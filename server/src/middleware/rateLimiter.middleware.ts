import rateLimit from 'express-rate-limit';

const FIFTEEN_MINUTES_MS = 1 * 1000;

const rateLimitHandler = {
  success: false,
  message: 'Too many requests, please try again later',
  code: 'RATE_LIMIT_EXCEEDED',
};

export const globalLimiter = rateLimit({
  windowMs: FIFTEEN_MINUTES_MS,
  limit: 100,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: rateLimitHandler,
});

export const authLimiter = rateLimit({
  windowMs: FIFTEEN_MINUTES_MS,
  limit: 30,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: rateLimitHandler,
});

export const publicLimiter = rateLimit({
  windowMs: FIFTEEN_MINUTES_MS,
  limit: 30,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: rateLimitHandler,
});

export const presignLimiter = rateLimit({
  windowMs: FIFTEEN_MINUTES_MS,
  limit: 30,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  keyGenerator: (req) => req.user?.id ?? req.ip ?? 'unknown',
  message: rateLimitHandler,
});
