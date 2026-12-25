import { loginAdmin } from "../services/auth.service.js";

export async function login(req, res, next) {
  try {
    const data = loginAdmin(req.body || {});
    res.json({ ok: true, ...data });
  } catch (err) {
    next(err);
  }
}