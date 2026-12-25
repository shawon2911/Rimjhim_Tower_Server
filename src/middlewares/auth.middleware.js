import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

function extractToken(req) {
  const authHeader = req.headers.authorization || "";
  const bearerToken = authHeader.startsWith("Bearer ")
    ? authHeader.slice(7).trim()
    : null;
  const cookieToken = req.cookies?.admin_token || null;
  return bearerToken || cookieToken;
}

export function requireAdmin(req, res, next) {
  const token = extractToken(req);

  if (!token) {
    return res
      .status(401)
      .json({ ok: false, message: "অনুমোদন নেই (অ্যাডমিন লগইন করুন)" });
  }

  try {
    const payload = jwt.verify(token, env.jwtSecret);
    if (payload.role !== "admin") {
      return res
        .status(403)
        .json({ ok: false, message: "শুধুমাত্র অ্যাডমিনের অনুমতি রয়েছে" });
    }
    req.admin = payload;
    return next();
  } catch {
    return res
      .status(401)
      .json({ ok: false, message: "সেশন মেয়াদোত্তীর্ণ, আবার লগইন করুন" });
  }
}

export function attachAdminIfPresent(req, _res, next) {
  const token = extractToken(req);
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