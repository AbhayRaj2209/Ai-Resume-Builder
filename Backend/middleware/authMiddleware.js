import jwt from 'jsonwebtoken';
import User from '../user.js';
import asyncHandler from './asyncHandler.js';

const unauthorized = (res, message) => res.status(401).json({ code: 'unauthorized', message });

// Requires a valid login token and attaches the user as req.user.
const protect = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';

  if (!token) {
    return unauthorized(res, 'Please log in to continue.');
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    return unauthorized(res, error.name === 'TokenExpiredError'
      ? 'Your session has expired. Please log in again.'
      : 'Invalid session. Please log in again.');
  }

  // Password-reset tokens are signed with the same secret; they must never work as a login.
  if (decoded.purpose || !decoded.userId) {
    return unauthorized(res, 'Invalid session. Please log in again.');
  }

  const user = await User.findById(decoded.userId).select('-password');
  if (!user || user.isActive === false) {
    return unauthorized(res, 'Your account is no longer available. Please log in again.');
  }

  req.user = user;
  next();
});

export default protect;
