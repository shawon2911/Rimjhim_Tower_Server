import {
  createPayment,
  deletePayment,
  listPayments,
  updatePayment,
} from "../services/payment.service.js";

export async function fetchPayments(req, res, next) {
  try {
    const payments = await listPayments(req.query.month);
    res.json({ ok: true, payments });
  } catch (err) {
    next(err);
  }
}

export async function addPayment(req, res, next) {
  try {
    const payment = await createPayment(req.body || {});
    res.status(201).json({ ok: true, payment });
  } catch (err) {
    next(err);
  }
}

export async function editPayment(req, res, next) {
  try {
    const payment = await updatePayment(req.params.id, req.body || {});
    res.json({ ok: true, payment });
  } catch (err) {
    next(err);
  }
}

export async function removePayment(req, res, next) {
  try {
    const result = await deletePayment(req.params.id);
    res.json({ ok: true, ...result });
  } catch (err) {
    next(err);
  }
}