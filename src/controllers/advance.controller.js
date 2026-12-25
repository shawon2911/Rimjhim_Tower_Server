import { createAdvance, listAdvances, settleAdvance } from "../services/advance.service.js";

export async function fetchAdvances(_req, res, next) {
  try {
    const advances = await listAdvances();
    res.json({ ok: true, advances });
  } catch (err) {
    next(err);
  }
}

export async function addAdvance(req, res, next) {
  try {
    const advance = await createAdvance(req.body || {});
    res.status(201).json({ ok: true, advance });
  } catch (err) {
    next(err);
  }
}

export async function patchAdvanceSettle(req, res, next) {
  try {
    const advance = await settleAdvance(req.params.id, req.body?.amount);
    res.json({ ok: true, advance });
  } catch (err) {
    next(err);
  }
}