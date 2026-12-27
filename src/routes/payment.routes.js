
import { Router } from "express";
import { requireAdmin } from "../middlewares/auth.middleware.js";
import {
  addPayment,
  editPayment,
  fetchPayments,
  removePayment,
} from "../controllers/payment.controller.js";

const router = Router();
router.get("/", fetchPayments);
router.post("/", requireAdmin, addPayment);
router.patch("/:id", requireAdmin, editPayment);
router.delete("/:id", requireAdmin, removePayment);
export default router;