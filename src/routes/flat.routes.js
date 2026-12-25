import { Router } from "express";
import { requireAdmin } from "../middlewares/auth.middleware.js";
import {
  fetchFlats,
  addFlat,
  patchFlat,
  deleteFlat,
} from "../controllers/flat.controller.js";

const router = Router();

router.get("/", fetchFlats);
router.post("/", requireAdmin, addFlat);
router.put("/:id", requireAdmin, patchFlat);
router.delete("/:id", requireAdmin, deleteFlat);

export default router;