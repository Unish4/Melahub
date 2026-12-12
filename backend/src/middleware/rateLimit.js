import { rateLimit } from "express-rate-limit";
import { ApiError } from "../utils/ApiError.js";

const createLimiter = ({ windowMs, limit, message }) =>
  rateLimit({
    windowMs,
    limit,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    handler: (req, res, next) => next(ApiError.tooManyRequests(message)),
  });

export const globalLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  message: "Too many requests. Try again in a few minutes.",
});

export const authLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  message: "Too many attempts. Try again in 15 minutes.",
});

export const checkinLimiter = createLimiter({
  windowMs: 60 * 1000,
  limit: 60,
  message: "Scanning too fast. Wait a moment.",
});
