import { Router } from "express";
import { requireAdmin } from "../middlewares/auth.middleware.js";
import { addAdvance, fetchAdvances, patchAdvanceSettle } from "../controllers/advance.controller.js";

const router = Router();
router.get("/", fetchAdvances);
router.post("/", requireAdmin, addAdvance);
router.patch("/:id/settle", requireAdmin, patchAdvanceSettle);
export default router;