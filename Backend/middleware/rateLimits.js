// middleware/rateLimits.js
import { rateLimit } from 'express-rate-limit';

const limiter = (limit, message) => rateLimit({
  windowMs: 15 * 60 * 1000,
  limit,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { message }
});

// Endpoints that send email, each with its own budget: stops one client from mail-bombing an
// inbox or burning the quota, without a few mistyped signups blocking a password reset.
const EMAIL_LIMIT_MESSAGE = 'Too many email requests. Please wait a few minutes and try again.';
export const signupLimit = limiter(5, EMAIL_LIMIT_MESSAGE);
export const resendLimit = limiter(5, EMAIL_LIMIT_MESSAGE);
export const resetEmailLimit = limiter(5, EMAIL_LIMIT_MESSAGE);

// Password guessing.
export const loginLimit = limiter(20, 'Too many sign-in attempts. Please wait a few minutes and try again.');
