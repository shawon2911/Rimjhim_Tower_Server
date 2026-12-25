import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { appError } from "../utils/validators.js";

export function loginAdmin({ username, password }) {
  const inputUser = String(username || "").trim();
  const inputPass = String(password || "");

  if (inputUser !== env.adminUser || inputPass !== env.adminPass) {
    throw appError("ভুল ইউজারনেম বা পাসওয়ার্ড", 401);
  }

  const token = jwt.sign(
    { role: "admin", username: env.adminUser },
    env.jwtSecret,
    { expiresIn: "7d" }
  );

  return {
    token,
    admin: { username: env.adminUser, role: "admin" },
  };
}