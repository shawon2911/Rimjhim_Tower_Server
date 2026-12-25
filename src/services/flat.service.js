import { collections } from "../config/db.js";
import {
  appError,
  isNonNegativeNumber,
  isValidObjectId,
  toObjectId,
} from "../utils/validators.js";

const DEFAULT_NAMES = [
  "আব্দুল করিম",
  "রহিমা বেগম",
  "মোঃ সেলিম",
  "নাসরিন আক্তার",
  "জাহিদ হাসান",
  "ফারুক আহমেদ",
  "শামীমা সুলতানা",
  "কামরুল ইসলাম",
  "তানভীর রহমান",
  "সালমা খাতুন",
  "মাহবুব আলম",
  "রেজাউল হক",
  "শিরিন জাহান",
  "আনোয়ার হোসেন",
  "নূরুল আমিন",
];

const FLOORS = ["২", "৩", "৪", "৫", "৬", "৭", "৮"];

function buildSeedFlats() {
  const places = [
    "নিচতলা",
    ...FLOORS.flatMap((f) => [`${f} তলা উত্তর`, `${f} তলা দক্ষিণ`]),
  ];
  const now = new Date();

  return places.map((place, index) => ({
    flatIndex: index,
    place,
    owner: DEFAULT_NAMES[index] || `মালিক ${index + 1}`,
    tenant: "",
    phone: "",
    note: "",
    charge: 500,
    vacant: place === "৭ তলা উত্তর",
    createdAt: now,
    updatedAt: now,
  }));
}

export async function ensureFlatsSeeded() {
  const count = await collections.flats().countDocuments();
  if (count === 0) {
    await collections.flats().insertMany(buildSeedFlats());
  }
}

function sanitizeFlat(doc, includePhone = false) {
  const { phone, ...publicFields } = doc;
  return includePhone ? doc : publicFields;
}

export async function getAllFlats({ includePhone = false } = {}) {
  await ensureFlatsSeeded();
  const docs = await collections.flats().find({}).sort({ flatIndex: 1 }).toArray();
  return docs.map((d) => sanitizeFlat(d, includePhone));
}

export async function updateFlat(id, payload) {
  if (!isValidObjectId(id)) {
    throw appError("সঠিক ফ্ল্যাট আইডি পাওয়া যায়নি", 400);
  }

  const updates = {};
  if (payload.owner !== undefined) {
    const owner = String(payload.owner).trim();
    if (!owner) throw appError("মালিকের নাম খালি রাখা যাবে না", 400);
    updates.owner = owner;
  }
  if (payload.tenant !== undefined) updates.tenant = String(payload.tenant).trim();
  if (payload.phone !== undefined) updates.phone = String(payload.phone).trim();
  if (payload.note !== undefined) updates.note = String(payload.note).trim();
  if (payload.vacant !== undefined) updates.vacant = Boolean(payload.vacant);
  if (payload.charge !== undefined) {
    if (!isNonNegativeNumber(payload.charge)) {
      throw appError("মাসিক চার্জ সঠিক সংখ্যা হতে হবে", 400);
    }
    updates.charge = Number(payload.charge);
  }

  updates.updatedAt = new Date();

  const result = await collections.flats().findOneAndUpdate(
    { _id: toObjectId(id) },
    { $set: updates },
    { returnDocument: "after" }
  );

  if (!result) throw appError("ফ্ল্যাট পাওয়া যায়নি", 404);
  return sanitizeFlat(result, true);
}

export async function createFlat(payload = {}) {
  const place = String(payload.place || "").trim();
  const owner = String(payload.owner || "").trim();
  const charge = Number(payload.charge ?? 500);

  if (!place || !owner) {
    throw appError("ফ্ল্যাটের নাম এবং মালিকের নাম আবশ্যক", 400);
  }
  if (!isNonNegativeNumber(charge)) {
    throw appError("মাসিক চার্জ সঠিক সংখ্যা হতে হবে", 400);
  }

  const lastFlat = await collections
    .flats()
    .find({})
    .sort({ flatIndex: -1 })
    .limit(1)
    .toArray();
  const nextIndex = (lastFlat[0]?.flatIndex ?? -1) + 1;

  const now = new Date();
  const doc = {
    flatIndex: nextIndex,
    place,
    owner,
    tenant: String(payload.tenant || "").trim(),
    phone: String(payload.phone || "").trim(),
    note: String(payload.note || "").trim(),
    charge,
    vacant: Boolean(payload.vacant),
    createdAt: now,
    updatedAt: now,
  };

  const result = await collections.flats().insertOne(doc);
  return sanitizeFlat({ _id: result.insertedId, ...doc }, true);
}

export async function removeFlat(id) {
  if (!isValidObjectId(id)) {
    throw appError("সঠিক ফ্ল্যাট আইডি পাওয়া যায়নি", 400);
  }

  const result = await collections.flats().deleteOne({ _id: toObjectId(id) });
  if (result.deletedCount === 0) {
    throw appError("ফ্ল্যাট পাওয়া যায়নি", 404);
  }

  return { deletedId: id };
}