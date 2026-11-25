import assert from 'node:assert/strict';
import test from 'node:test';
import {
  describeGeminiFailure,
  parseGeminiReview,
  validateReviewEvidence
} from '../services/geminiService.js';

test('accepts and bounds a structured Gemini resume review', () => {
  const review = parseGeminiReview(JSON.stringify({
    jobMatchScore: 82,
    summary: 'Strong alignment.',
    matchedKeywords: ['React', 'Node.js'],
    missingKeywords: ['Kubernetes'],
    improvementSuggestions: [{
      section: 'Experience',
      original: 'Built an API.',
      rewrite: 'Built an API.',
      reason: 'Connect the work to the job requirements.'
    }]
  }));

  assert.equal(review.jobMatchScore, 82);
  assert.deepEqual(review.matchedKeywords, ['React', 'Node.js']);
  assert.equal(review.improvementSuggestions[0].section, 'Experience');
});

test('rejects malformed or out-of-range Gemini responses', () => {
  assert.throws(() => parseGeminiReview('{invalid json'), /invalid JSON/);
  assert.throws(() => parseGeminiReview(JSON.stringify({
    jobMatchScore: 101,
    summary: 'Invalid score',
    matchedKeywords: [],
    missingKeywords: [],
    improvementSuggestions: []
  })), /invalid resume review/);
});

test('requires keywords and rewrite excerpts to be supported by the source texts', () => {
  const resume = 'Built a React application with Node.js.';
  const job = 'Seeking React and Node.js skills. Kubernetes is a plus.';
  const review = parseGeminiReview(JSON.stringify({
    jobMatchScore: 82,
    summary: 'Relevant experience.',
    matchedKeywords: ['React', 'Node.js'],
    missingKeywords: ['Kubernetes'],
    improvementSuggestions: [{
      section: 'Projects',
      original: 'Built a React application with Node.js.',
      rewrite: 'Developed a React application with Node.js.',
      reason: 'Use a more direct action verb.'
    }]
  }));

  assert.equal(validateReviewEvidence(review, resume, job), review);
  assert.throws(() => validateReviewEvidence({
    ...review,
    improvementSuggestions: [{
      ...review.improvementSuggestions[0],
      rewrite: 'Built an application serving 200 users.'
    }]
  }, resume, job), /unsupported number/);
  assert.throws(() => validateReviewEvidence({
    ...review,
    matchedKeywords: ['Kubernetes']
  }, resume, job), /matched keyword/);
});

test('explains when Google blocks this project from Gemini free-tier access', () => {
  const result = describeGeminiFailure(new Error(JSON.stringify({
    error: {
      code: 403,
      message: 'The Gemini API free tier is not available for this project. Please set up billing.',
      status: 'PERMISSION_DENIED'
    }
  })));

  assert.equal(result.code, 'billing_required');
  assert.match(result.message, /enable billing/i);
  assert.match(result.message, /may incur charges/i);
});
