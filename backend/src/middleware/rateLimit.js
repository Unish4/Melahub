import { ipKeyGenerator, rateLimit } from 'express-rate-limit';
import { ApiError } from '../utils/ApiError.js';
import { REFRESH_COOKIE_NAME, verifyRefreshToken } from '../utils/tokens.js';

const getRefreshRateLimitKey = (req) => {
  const token = req.cookies?.[REFRESH_COOKIE_NAME];
  if (token) {
    try {
      const payload = verifyRefreshToken(token);
      if (payload?.sub) {
        return `refresh:user:${payload.sub}`;
      }
    } catch {
      // Unverified or expired cookies fall back to IP throttling.
    }
  }
  return `refresh:ip:${ipKeyGenerator(req.ip ?? '')}`;
};

const createLimiter = ({ windowMs, limit, message, keyGenerator }) =>
  rateLimit({
    windowMs,
    limit,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    ...(keyGenerator && { keyGenerator }),
    handler: (req, res, next) => next(ApiError.tooManyRequests(message)),
  });

export const globalLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  message: 'Too many requests. Try again in a few minutes.',
});

// Counted per email address, so a whole college sharing one IP isn't blocked together.
export const loginLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  message: 'Too many login attempts. Try again in 15 minutes.',
  keyGenerator: (req) =>
    `login:${String(req.body?.email ?? '').trim().toLowerCase()}`,
});

export const registerLimiter = createLimiter({
  windowMs: 60 * 60 * 1000,
  limit: 30,
  message: 'Too many accounts created. Try again later.',
});

export const refreshLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 60,
  message: 'Too many session refreshes. Try again shortly.',
  keyGenerator: getRefreshRateLimitKey,
});

export const checkinLimiter = createLimiter({
  windowMs: 60 * 1000,
  limit: 60,
  message: 'Scanning too fast. Wait a moment.',
});