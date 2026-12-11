import crypto from 'crypto';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import User, { isEmailVerified } from '../user.js';
import asyncHandler from '../middleware/asyncHandler.js';
import { CLIENT_URL } from '../config/env.js';
import { sendLinkEmail } from '../utils/mailer.js';

const EMAIL_RE = /^\S+@\S+\.\S+$/;
const MIN_PASSWORD = 6;

const normalizeEmail = (email) => (typeof email === 'string' ? email.trim().toLowerCase() : '');

const generateToken = (user) => {
  return jwt.sign(
    { userId: user._id, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '1h' }
  );
};

// Ties a reset link to the current password, so the link stops working once it has been used.
const passwordFingerprint = (user) => crypto.createHash('sha256').update(user.password || '').digest('hex').slice(0, 16);

// Reads a single-purpose token (email verification, password reset); null if invalid or expired.
const readPurposeToken = (token, purpose) => {
  try {
    const decoded = jwt.verify(String(token), process.env.JWT_SECRET);
    return decoded.purpose === purpose ? decoded : null;
  } catch {
    return null;
  }
};

const sendVerificationEmail = (user) => {
  const token = jwt.sign(
    { userId: user._id, email: user.email, purpose: 'verify-email' },
    process.env.JWT_SECRET,
    { expiresIn: '24h' }
  );
  return sendLinkEmail({
    to: user.email,
    subject: 'Verify your email for Smart Resume Builder',
    intro: 'Welcome! Confirm this is your email address to activate your account.',
    link: `${CLIENT_URL}/verify-email?token=${encodeURIComponent(token)}`,
    linkText: 'Verify my email',
    outro: 'This link expires in 24 hours. If you did not create an account, you can ignore this email.'
  });
};

const signup = asyncHandler(async (req, res) => {
  const email = normalizeEmail(req.body?.email);
  const password = req.body?.password;

  if (!EMAIL_RE.test(email)) {
    res.status(400);
    throw new Error('Please enter a valid email address.');
  }
  if (typeof password !== 'string' || password.length < MIN_PASSWORD) {
    res.status(400);
    throw new Error(`Password must be at least ${MIN_PASSWORD} characters.`);
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const existingUser = await User.findOne({ email });
  let user;

  if (existingUser && isEmailVerified(existingUser)) {
    res.status(400);
    throw new Error(existingUser.password
      ? 'User with this email already exists.'
      : 'This email is registered with Google or GitHub sign-in. Use that button to log in.');
  } else if (existingUser) {
    // Never verified: whoever signed up first did not prove they own the address, so a new
    // signup replaces the password. Only the inbox owner can then activate the account.
    existingUser.password = hashedPassword;
    user = await existingUser.save();
  } else {
    try {
      user = await User.create({ email, password: hashedPassword, emailVerified: false });
    } catch (error) {
      if (error.code === 11000) {
        res.status(400);
        throw new Error('User with this email already exists.');
      }
      throw error;
    }
  }

  await sendVerificationEmail(user);
  res.status(201).json({
    message: `We sent a verification link to ${email}. Open it to activate your account.`,
    verificationRequired: true
  });
});

const login = asyncHandler(async (req, res) => {
  const email = normalizeEmail(req.body?.email);
  const password = req.body?.password;

  if (!email || typeof password !== 'string' || !password) {
    res.status(400);
    throw new Error('Email and password are required.');
  }

  const user = await User.findOne({ email });

  if (user && !user.password && (user.googleId || user.githubId)) {
    res.status(401);
    throw new Error(`This account uses ${user.googleId ? 'Google' : 'GitHub'} sign-in. Use that button to log in.`);
  }

  if (!user || !user.password || !(await bcrypt.compare(password, user.password))) {
    res.status(401);
    throw new Error('Invalid credentials');
  }

  // Checked after the password so the verification state isn't revealed to strangers.
  if (!isEmailVerified(user)) {
    return res.status(403).json({
      code: 'email_unverified',
      message: 'Please verify your email before signing in. Check your inbox for the link, or send a new one.'
    });
  }

  user.lastLoginAt = new Date();
  await user.save();

  const token = generateToken(user);
  res.status(200).json({ message: 'Login successful', token });
});

// Confirms the emailed link and signs the user in.
const verifyEmail = asyncHandler(async (req, res) => {
  const decoded = readPurposeToken(req.body?.token, 'verify-email');
  const user = decoded && await User.findById(decoded.userId);

  // The address must still match: the link proves ownership of that address only.
  if (!user || user.email !== decoded.email) {
    res.status(400);
    throw new Error('This verification link is invalid or has expired. Request a new one below.');
  }

  user.emailVerified = true;
  user.lastLoginAt = new Date();
  await user.save();

  res.status(200).json({ message: 'Email verified. Welcome aboard!', token: generateToken(user) });
});

const resendVerification = asyncHandler(async (req, res) => {
  const email = normalizeEmail(req.body?.email);
  const user = email && await User.findOne({ email });

  if (user && user.password && !isEmailVerified(user)) {
    await sendVerificationEmail(user);
  }

  // Same answer whether or not the account exists.
  res.status(200).json({
    message: 'If that account is waiting for verification, a new link is on its way.'
  });
});

// OAuth success: send the browser back to the frontend with the token in the URL
// fragment (fragments are never sent to servers, so the token stays out of logs).
// A plain redirect works everywhere — the previous popup + postMessage approach
// broke when the popup lost its opener or the frontend route did not exist.
const oauthSuccess = (req, res) => {
  const token = generateToken(req.user);
  res.redirect(`${CLIENT_URL}/login-success#token=${encodeURIComponent(token)}`);
};

const oauthFailure = (res, message) => {
  res.redirect(`${CLIENT_URL}/login?oauth_error=${encodeURIComponent(message)}`);
};

const googleCallback = oauthSuccess;
const githubCallback = oauthSuccess;

const requestPasswordReset = asyncHandler(async (req, res) => {
  const email = normalizeEmail(req.body?.email);

  if (!email) {
    res.status(400);
    throw new Error('Email is required');
  }

  const user = await User.findOne({ email });
  if (user) {
    const resetToken = jwt.sign(
      { userId: user._id, purpose: 'reset', fp: passwordFingerprint(user) },
      process.env.JWT_SECRET,
      { expiresIn: '15m' }
    );
    await sendLinkEmail({
      to: user.email,
      subject: 'Reset your Smart Resume Builder password',
      intro: 'We received a request to reset your password.',
      link: `${CLIENT_URL}/reset-password?token=${encodeURIComponent(resetToken)}`,
      linkText: 'Choose a new password',
      outro: 'This link expires in 15 minutes and works once. If you did not ask for it, ignore this email.'
    });
  }

  res.status(200).json({
    message: 'If an account exists for that email, a password reset link has been sent.'
  });
});

const resetPassword = asyncHandler(async (req, res) => {
  const { token, password } = req.body || {};

  if (!token || !password) {
    res.status(400);
    throw new Error('Token and password are required');
  }
  if (typeof password !== 'string' || password.length < MIN_PASSWORD) {
    res.status(400);
    throw new Error(`Password must be at least ${MIN_PASSWORD} characters.`);
  }

  const decoded = readPurposeToken(token, 'reset');
  const user = decoded && await User.findById(decoded.userId);

  if (!user || decoded.fp !== passwordFingerprint(user)) {
    res.status(400);
    throw new Error('This reset link is invalid, expired or already used. Please request a new one.');
  }

  user.password = await bcrypt.hash(password, 10);
  // The link was delivered to the inbox, which proves ownership of the address.
  user.emailVerified = true;
  await user.save();

  res.status(200).json({ message: 'Password reset successful. You can now sign in.' });
});

export {
  signup, login, verifyEmail, resendVerification, googleCallback, githubCallback,
  oauthFailure, requestPasswordReset, resetPassword, generateToken
};
export default {
  signup, login, verifyEmail, resendVerification, googleCallback, githubCallback,
  oauthFailure, requestPasswordReset, resetPassword, generateToken
};
