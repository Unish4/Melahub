import bcrypt from "bcryptjs";
import { User } from "../models/User.js";
import { ApiError } from "../utils/ApiError.js";
import {
  REFRESH_COOKIE_NAME,
  clearRefreshCookie,
  issueSession,
  verifyRefreshToken,
} from "../utils/tokens.js";

// Used to make "email not found" take as long as "wrong password".
const timingGuardHash = bcrypt.hash("melahub-timing-guard", 12);

const INVALID_CREDENTIALS = "Incorrect email or password";
const SESSION_EXPIRED = "Session expired, please log in again";

const sendSession = (res, user, statusCode = 200) => {
  const accessToken = issueSession(res, user);
  res.status(statusCode).json({ success: true, data: { user, accessToken } });
};

export const register = async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body;

    if (!name || !email || !password) {
      throw ApiError.badRequest("Missing required fields");
    }

    if (await User.exists({ email })) {
      throw ApiError.conflict("An account with this email already exists");
    }

    const user = await User.create({ name, email, password, phone });
    sendSession(res, user, 201);
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select("+password");

    if (!user) {
      await bcrypt.compare(password, await timingGuardHash);
      throw ApiError.unauthorized(INVALID_CREDENTIALS);
    }

    const passwordMatches = await user.comparePassword(password);

    if (!passwordMatches) {
      throw ApiError.unauthorized(INVALID_CREDENTIALS);
    }

    if (user.isSuspended) {
      throw ApiError.forbidden("This account has been suspended");
    }

    sendSession(res, user);
  } catch (error) {
    next(error);
  }
};

export const refresh = async (req, res, next) => {
  try {
    const token = req.cookies?.[REFRESH_COOKIE_NAME];
    if (!token) {
      throw ApiError.unauthorized("No active session");
    }

    let payload;
    try {
      payload = verifyRefreshToken(token);
    } catch (error) {
      clearRefreshCookie(res);
      throw ApiError.unauthorized(SESSION_EXPIRED);
    }

    const user = await User.findById(payload.sub);
    if (!user || user.tokenVersion !== payload.tv) {
      clearRefreshCookie(res);
      throw ApiError.unauthorized(SESSION_EXPIRED);
    }

    if (user.isSuspended) {
      clearRefreshCookie(res);
      throw ApiError.forbidden("This account has been suspended");
    }

    sendSession(res, user);
  } catch (error) {
    next(error);
  }
};

export const logout = async (req, res, next) => {
  try {
    clearRefreshCookie(res);
    res.json({ success: true, message: "Logged out" });
  } catch (error) {
    next(error);
  }
};

export const logoutAllDevices = async (req, res, next) => {
  try {
    await User.updateOne({ _id: req.user._id }, { $inc: { tokenVersion: 1 } });
    clearRefreshCookie(res);
    res.json({ success: true, message: "Logged out from all devices" });
  } catch (error) {
    next(error);
  }
};

export const getMe = async (req, res, next) => {
  try {
    res.json({ success: true, data: { user: req.user } });
  } catch (error) {
    next(error);
  }
};
