import { Router } from "express";
import { requireAdmin } from "../middlewares/auth.middleware.js";
import {
  addExpense,
  editExpense,
  fetchExpenses,
  removeExpense,
} from "../controllers/expense.controller.js";

const router = Router();
router.get("/", fetchExpenses);
router.post("/", requireAdmin, addExpense);
router.patch("/:id", requireAdmin, editExpense);
router.delete("/:id", requireAdmin, removeExpense);
export default router;