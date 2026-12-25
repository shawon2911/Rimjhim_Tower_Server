import { collections } from "../config/db.js";
import { appError, isNonNegativeNumber } from "../utils/validators.js";

const DEFAULT_CATEGORIES = [
  { name: "প্রিপেইড মিটার রিচার্জ", on: true },
  { name: "ঢাকা ওয়াসা বিল", on: true },
  { name: "বিল্ডিং সার্ভিসিং / মেরামত", on: true },
];

async function ensureConfig() {
  const existing = await collections.config().findOne({ key: "building" });
  if (existing) return existing;

  const doc = {
    key: "building",
    buildingName: "রিমঝিম টাওয়ার",
    openingBalance: 0,
    categories: DEFAULT_CATEGORIES,
    updatedAt: new Date(),
  };
  await collections.config().insertOne(doc);
  return doc;
}

export async function getConfig() {
  return ensureConfig();
}

export async function updateConfig(payload) {
  const current = await ensureConfig();
  const updates = {};

  if (payload.buildingName !== undefined) {
    const name = String(payload.buildingName).trim();
    if (!name) throw appError("বিল্ডিংয়ের নাম খালি রাখা যাবে না", 400);
    updates.buildingName = name;
  }

  if (payload.openingBalance !== undefined) {
    if (!isNonNegativeNumber(payload.openingBalance)) {
      throw appError("শুরুর জের সঠিক সংখ্যা হতে হবে", 400);
    }
    updates.openingBalance = Number(payload.openingBalance);
  }

  if (Array.isArray(payload.categories)) {
    updates.categories = payload.categories
      .map((c) => ({
        name: String(c.name || "").trim(),
        on: Boolean(c.on),
      }))
      .filter((c) => c.name.length > 0);
  }

  if (payload.newCategory) {
    const name = String(payload.newCategory).trim();
    const list = updates.categories || current.categories || [];
    if (name && !list.some((c) => c.name === name)) {
      updates.categories = [...list, { name, on: true }];
    }
  }

  updates.updatedAt = new Date();

  const res = await collections.config().findOneAndUpdate(
    { key: "building" },
    { $set: updates },
    { returnDocument: "after" }
  );

  return res;
}