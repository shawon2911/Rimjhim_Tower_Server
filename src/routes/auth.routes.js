import { Router } from "express";
import { requireAdmin } from "../middlewares/auth.middleware.js";
import { login, logout, getMe } from "../controllers/auth.controller.js";

const router = Router();

router.post("/login", login);
router.post("/logout", logout);
router.get("/me", requireAdmin, getMe);

export default router;