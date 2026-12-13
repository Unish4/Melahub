import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

const ALGORITHM = "HS256";
const ACCESS_TOKEN_TTL = "15m";
const REFRESH_TOKEN_TTL_DAYS = 7;
const REFRESH_TOKEN_TTL_SECONDS = REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60;

export const REFRESH_COOKIE_NAME = "melahub_rt";

const refreshCookieOptions = {
  httpOnly: true,
  secure: env.isProduction,
  sameSite: env.isProduction ? "none" : "lax",
  path: "/api/auth",
};

export const signAccessToken = (user) =>
  jwt.sign(
    {
      tv: user.tokenVersion,
    },
    env.jwtAccessSecret,
    {
      subject: user.id,
      expiresIn: ACCESS_TOKEN_TTL,
      algorithm: ALGORITHM,
    },
  );

const signRefreshToken = (user) =>
  jwt.sign(
    {
      tv: user.tokenVersion,
    },
    env.jwtRefreshSecret,
    {
      subject: user.id,
      expiresIn: REFRESH_TOKEN_TTL_SECONDS,
      algorithm: ALGORITHM,
    },
  );

export const verifyAccessToken = (token) =>
  jwt.verify(token, env.jwtAccessSecret, { algorithms: [ALGORITHM] });

export const verifyRefreshToken = (token) =>
  jwt.verify(token, env.jwtRefreshSecret, { algorithms: [ALGORITHM] });

export const clearRefreshCookie = (res) => {
  res.clearCookie(REFRESH_COOKIE_NAME, refreshCookieOptions);
};

export const issueSession = (res, user) => {
  res.cookie(REFRESH_COOKIE_NAME, signRefreshToken(user), {
    ...refreshCookieOptions,
    maxAge: REFRESH_TOKEN_TTL_SECONDS * 1000,
  });
  return signAccessToken(user);
};
