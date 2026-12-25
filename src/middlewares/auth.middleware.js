import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { appError } from "../utils/validators.js";

export function requireAdmin(req, _res, next) {
  const authHeader = req.headers.authorization || "";
  const bearerToken = authHeader.startsWith("Bearer ")
    ? authHeader.slice(7).trim()
    : null;
  const cookieToken = req.cookies?.admin_token || null;
  const token = bearerToken || cookieToken;

  if (!token) {
    return next(appError("অ্যাডমিন লগইন প্রয়োজন", 401));
  }

  try {
    const payload = jwt.verify(token, env.jwtSecret);
    if (payload.role !== "admin") {
      return next(appError("অনুমতি নেই", 403));
    }
    req.admin = payload;
    return next();
  } catch {
    return next(appError("সেশন মেয়াদোত্তীর্ণ, আবার লগইন করুন", 401));
  }
}

export function attachAdminIfPresent(req, _res, next) {
  const authHeader = req.headers.authorization || "";
  const bearerToken = authHeader.startsWith("Bearer ")
    ? authHeader.slice(7).trim()
    : null;
  const cookieToken = req.cookies?.admin_token || null;
  const token = bearerToken || cookieToken;

  if (!token) return next();

  try {
    const payload = jwt.verify(token, env.jwtSecret);
    if (payload.role === "admin") {
      req.admin = payload;
    }
  } catch {
    // Public read route: ignore invalid/expired token
  }

  return next();
}