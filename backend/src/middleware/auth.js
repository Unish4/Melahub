import { User } from "../models/User.js";
import { ApiError } from "../utils/ApiError.js";
import { verifyAccessToken } from "../utils/tokens.js";

export const protect = async (req, res, next) => {
  try {
    const [scheme, token] = (req.headers.authorization ?? "").split(" ");
    if (scheme !== "Bearer" || !token) {
      throw ApiError.unauthorized();
    }

    const payload = verifyAccessToken(token);
    const user = await User.findById(payload.sub);

    if (!user || user.tokenVersion !== payload.tv) {
      throw ApiError.unauthorized("Session expired");
    }
    if (user.isSuspended) {
      throw ApiError.forbidden("This account has been suspended");
    }

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
};

export const optionalAuth = (req, res, next) => {
  if (!req.headers.authorization) return next();
  return protect(req, res, next);
};

export const requireRole =
  (...allowedRoles) =>
  (req, res, next) => {
    if (!req.user) return next(ApiError.unauthorized());
    if (!allowedRoles.includes(req.user.role))
      return next(ApiError.forbidden());
    next();
  };
