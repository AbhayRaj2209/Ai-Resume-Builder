// routes/atsRoutes.js
import express from 'express';
import { rateLimit } from 'express-rate-limit';
import { checkATSScore, getSuggestions } from '../controllers/atsController.js';
import protect from '../middleware/authMiddleware.js';

const router = express.Router();

// Login required: these endpoints spend the server's Gemini quota.
router.use(protect);
const atsRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 8,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { message: 'Too many ATS requests. Please try again later.' }
});

// ATS Score Check Route
router.post('/check', atsRateLimit, checkATSScore);

// Get AI Suggestions Route
router.post('/suggestions', getSuggestions);

export default router;
