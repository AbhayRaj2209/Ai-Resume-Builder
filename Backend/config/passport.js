import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { Strategy as GitHubStrategy } from 'passport-github2';
import User, { isEmailVerified } from '../user.js';
import { oauthConfig } from './env.js';

// Find the user by provider id, else by email (linking the provider to an
// existing password account), else create a new one. Callers pass only emails the
// provider has verified, so this sign-in proves ownership of the address.
export const findOrCreateUser = async ({ providerField, providerId, email, displayName }) => {
    const normalizedEmail = email.toLowerCase();
    let user = await User.findOne({ $or: [{ [providerField]: providerId }, { email: normalizedEmail }] });

    if (!user) {
        return User.create({ [providerField]: providerId, email: normalizedEmail, displayName, emailVerified: true });
    }

    if (!isEmailVerified(user)) {
        // Someone registered this address with a password but never proved they own it.
        // Drop that password so they can't get into the real owner's account.
        user.password = undefined;
        user.emailVerified = true;
    }
    if (!user[providerField]) user[providerField] = providerId;
    if (!user.displayName && displayName) user.displayName = displayName;
    user.lastLoginAt = new Date();
    await user.save();
    return user;
};

// Strategies are only registered when credentials are configured. Constructing a
// strategy without a clientID throws, which previously crashed the whole server
// (taking signup/login down with it) whenever these variables were missing.
if (oauthConfig.google.enabled) {
    passport.use(new GoogleStrategy({
        clientID: oauthConfig.google.clientID,
        clientSecret: oauthConfig.google.clientSecret,
        callbackURL: oauthConfig.google.callbackURL,
    }, async (accessToken, refreshToken, profile, done) => {
        try {
            const primary = profile.emails?.[0];
            if (!primary?.value) return done(null, false, { message: 'Your Google account did not share an email address.' });
            if (primary.verified === false) {
                return done(null, false, { message: 'Verify your email address with Google first, then try again.' });
            }
            const email = primary.value;
            const user = await findOrCreateUser({
                providerField: 'googleId',
                providerId: profile.id,
                email,
                displayName: profile.displayName,
            });
            return done(null, user);
        } catch (err) { return done(err, null); }
    }));
}

if (oauthConfig.github.enabled) {
    passport.use(new GitHubStrategy({
        clientID: oauthConfig.github.clientID,
        clientSecret: oauthConfig.github.clientSecret,
        callbackURL: oauthConfig.github.callbackURL,
        // Needed on the strategy itself so passport-github2 fetches private emails
        scope: ['user:email'],
        // Return every address with GitHub's verified flag (by default only the primary, unflagged)
        allRawEmails: true,
    }, async (accessToken, refreshToken, profile, done) => {
        try {
            // Only addresses GitHub has verified; otherwise the user's private noreply address,
            // which nobody else can claim.
            const verified = (profile.emails || []).filter((e) => e.verified === true && e.value);
            const email = (verified.find((e) => e.primary) || verified[0])?.value
                || `${profile.username}@users.noreply.github.com`;
            const user = await findOrCreateUser({
                providerField: 'githubId',
                providerId: profile.id,
                email,
                displayName: profile.displayName || profile.username,
            });
            return done(null, user);
        } catch (err) { return done(err, null); }
    }));
}

export default passport;
