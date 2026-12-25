import { getConfig, updateConfig } from "../services/config.service.js";
import { getMonthlySummary } from "../services/summary.service.js";

export async function getSummary(req, res, next) {
  try {
    const month = req.query.month;
    const includePhone = Boolean(req.admin);
    const data = await getMonthlySummary(month, { includePhone });
    res.json({ ok: true, ...data });
  } catch (err) {
    next(err);
  }
}

export async function fetchConfig(_req, res, next) {
  try {
    const config = await getConfig();
    res.json({ ok: true, config });
  } catch (err) {
    next(err);
  }
}

export async function patchConfig(req, res, next) {
  try {
    const config = await updateConfig(req.body || {});
    res.json({ ok: true, config });
  } catch (err) {
    next(err);
  }
}