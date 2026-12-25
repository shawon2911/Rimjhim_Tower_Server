import { getAllFlats, updateFlat, createFlat, removeFlat } from "../services/flat.service.js";

export async function fetchFlats(req, res, next) {
  try {
    const includePhone = Boolean(req.admin);
    const flats = await getAllFlats({ includePhone });
    res.json({ ok: true, flats });
  } catch (err) {
    next(err);
  }
}

export async function patchFlat(req, res, next) {
  try {
    const flat = await updateFlat(req.params.id, req.body || {});
    res.json({ ok: true, flat });
  } catch (err) {
    next(err);
  }
}

export async function addFlat(req, res, next) {
  try {
    const flat = await createFlat(req.body || {});
    res.status(201).json({ ok: true, flat });
  } catch (err) {
    next(err);
  }
}

export async function deleteFlat(req, res, next) {
  try {
    const result = await removeFlat(req.params.id);
    res.json({ ok: true, ...result });
  } catch (err) {
    next(err);
  }
}