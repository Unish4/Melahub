import { env } from "../config/env.js";
import { ApiError } from "../utils/ApiError.js";

const normalizeError = (error) => {
  if (error instanceof ApiError) {
    return error;
  }

  if (error.type === "entity.parse.failed") {
    return ApiError.badRequest("Invalid JSON in request body");
  }
  if (error.type === "entity.too.large") {
    return new ApiError(413, "Request body is too large");
  }

  if (error.name === "CastError") {
    return ApiError.badRequest(`Invalid value for ${error.path}`);
  }

  // Mongoose schema validation
  if (error.name === "ValidationError") {
    const details = Object.values(error.errors).map((fieldError) => ({
      field: fieldError.path,
      message: fieldError.message,
    }));
    return ApiError.badRequest("Validation failed", details);
  }

  // MongoDB unique index violation
  if (error.code === 11000) {
    const duplicateField = Object.keys(error.keyValue || {})[0] || "Value";
    return ApiError.conflict(`${duplicateField} already exists`);
  }

  // JWT errors
  if (error.name === "TokenExpiredError") {
    return ApiError.unauthorized("Session expired");
  }
  if (error.name === "JsonWebTokenError") {
    return ApiError.unauthorized("Invalid token");
  }

  return new ApiError(
    500,
    env.isProduction ? "Something went wrong" : error.message,
  );
};

export const errorHandler = (error, req, res, next) => {
  const normalizedError = normalizeError(error);

  if (normalizedError.statusCode >= 500) {
    console.error(`[${req.method} ${req.originalUrl}]`, error);
  }

  const responseBody = {
    success: false,
    message: normalizedError.message,
  };

  if (normalizedError.details) {
    responseBody.details = normalizedError.details;
  }

  if (!env.isProduction) {
    responseBody.stack = error.stack;
  }

  res.status(normalizedError.statusCode).json(responseBody);
};
