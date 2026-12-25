import { Router } from "express";
import { requireAdmin } from "../middlewares/auth.middleware.js";
import { fetchFlats, patchFlat } from "../controllers/flat.controller.js";

const router = Router();
router.get("/", fetchFlats);
router.patch("/:id", requireAdmin, patchFlat);
export default router;