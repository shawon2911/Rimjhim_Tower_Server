import {
  createExpense,
  deleteExpense,
  listExpenses,
  updateExpense,
} from "../services/expense.service.js";

export async function fetchExpenses(req, res, next) {
  try {
    const expenses = await listExpenses({
      month: req.query.month,
      category: req.query.category,
    });
    res.json({ ok: true, expenses });
  } catch (err) {
    next(err);
  }
}

export async function addExpense(req, res, next) {
  try {
    const expense = await createExpense(req.body || {});
    res.status(201).json({ ok: true, expense });
  } catch (err) {
    next(err);
  }
}

export async function editExpense(req, res, next) {
  try {
    const expense = await updateExpense(req.params.id, req.body || {});
    res.json({ ok: true, expense });
  } catch (err) {
    next(err);
  }
}

export async function removeExpense(req, res, next) {
  try {
    const result = await deleteExpense(req.params.id);
    res.json({ ok: true, ...result });
  } catch (err) {
    next(err);
  }
}