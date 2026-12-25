import { Router } from "express";
import { attachAdminIfPresent, requireAdmin } from "../middlewares/auth.middleware.js";
import { fetchConfig, getSummary, patchConfig } from "../controllers/summary.controller.js";

const router = Router();

router.get("/summary", attachAdminIfPresent, getSummary);
router.get("/config", fetchConfig);
router.patch("/config", requireAdmin, patchConfig);

export default router;