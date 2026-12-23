import type { ErrorRequestHandler } from "express";
import { AppError } from "../lib/api-error.js";
import { logger } from "../config/logger.js";

export const errorHandler: ErrorRequestHandler = (error, req, res, next) => {
  if (res.headersSent) {
    next(error);
    return;
  }

  if (error instanceof AppError) {
    res.status(error.status).json({
      error: {
        code: error.code,
        message: error.message,
        details: error.details,
      },
    });
    return;
  }

  logger.error(
    { err: error, method: req.method, path: req.path },
    "Unhandled error",
  );

  const responseBody = {
    error: {
      code: "INTERNAL_ERROR",
      message: "An unexpected error occurred",
    },
  };

  res.status(500).json(responseBody);
};
