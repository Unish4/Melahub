import { Router } from "express";
import {
  getMe,
  login,
  logout,
  logoutAllDevices,
  refresh,
  register,
} from "../controllers/auth.controller.js";
import { protect } from "../middleware/auth.js";
import {
  loginLimiter,
  refreshLimiter,
  registerLimiter,
} from "../middleware/rateLimit.js";
import { validate } from "../middleware/validate.js";
import { loginRules, registerRules } from "../validators/auth.validators.js";

const router = Router();

router.post("/register", registerLimiter, validate(registerRules), register);
router.post("/login", loginLimiter, validate(loginRules), login);
router.post("/refresh", refreshLimiter, refresh);
router.post("/logout", logout);
router.post("/logout-all", protect, logoutAllDevices);
router.get("/me", protect, getMe);

export default router;
