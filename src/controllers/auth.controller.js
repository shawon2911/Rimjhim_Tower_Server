import { loginAdmin } from "../services/auth.service.js";

const isProd = process.env.NODE_ENV === "production";

const cookieOptions = {
  httpOnly: true,
  sameSite: isProd ? "none" : "lax",
  secure: isProd,
  path: "/",
};

export async function login(req, res, next) {
  try {
    const data = await loginAdmin(req.body || {});
    const token = data?.token;

    if (token) {
      res.cookie("admin_token", token, {
        ...cookieOptions,
        maxAge: 7 * 24 * 60 * 60 * 1000, // ৭ দিন
      });
    }

    res.json({ ok: true, ...data });
  } catch (err) {
    next(err);
  }
}

export function logout(_req, res) {
  res.clearCookie("admin_token", cookieOptions);
  res.json({ ok: true, message: "লগআউট সফল হয়েছে" });
}

export function getMe(_req, res) {
  res.json({ ok: true, isAdmin: true });
}