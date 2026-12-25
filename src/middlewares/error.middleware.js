import { env } from "../config/env.js";

export function notFound(req, _res, next) {
  const err = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
  err.statusCode = 404;
  next(err);
}

export function errorHandler(err, _req, res, _next) {
  const status = err.statusCode || 500;
  const message =
    status === 500 && env.nodeEnv === "production"
      ? "সার্ভারে সমস্যা হয়েছে"
      : err.message || "অজানা ত্রুটি";

  res.status(status).json({
    ok: false,
    message,
  });
}