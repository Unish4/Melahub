import { validationResult } from "express-validator";
import { ApiError } from "../utils/ApiError.js";

export const validate = (rules) => [
  ...rules,
  (req, res, next) => {
    const result = validationResult(req);
    if (result.isEmpty()) return next();

    const details = result
      .array({ onlyFirstError: true })
      .map((error) => ({ field: error.path, message: error.msg }));

    next(ApiError.badRequest("Validation failed", details));
  },
];
