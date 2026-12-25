import { getAllFlats, updateFlat } from "../services/flat.service.js";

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