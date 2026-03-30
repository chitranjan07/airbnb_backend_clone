const rateLimit = require('express-rate-limit');
const { sendError } = require('../utils/apiResponse');

const createLimiter = (options = {}) =>
  rateLimit({
    windowMs: options.windowMs || parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
    max: options.max || parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
      sendError(res, {
        message: 'Too many requests, please try again later.',
        statusCode: 429,
      });
    },
    ...options,
  });

// General limiter
const generalLimiter = createLimiter();

// Strict limiter for auth endpoints
const authLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  max: 10,
});

// Upload limiter
const uploadLimiter = createLimiter({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 30,
});

module.exports = { generalLimiter, authLimiter, uploadLimiter };
