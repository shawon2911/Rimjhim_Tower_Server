import { collections } from "../config/db.js";
import {
  appError,
  isPositiveNumber,
  isValidObjectId,
  toObjectId,
} from "../utils/validators.js";

export async function listAdvances() {
  return collections.advances().find({}).sort({ date: -1, _id: -1 }).toArray();
}

export async function createAdvance(payload) {
  const { flatId, amount, date, note = "" } = payload;

  if (!isValidObjectId(flatId)) {
    throw appError("সঠিক ফ্ল্যাট নির্বাচন করুন", 400);
  }
  if (!isPositiveNumber(amount)) {
    throw appError("টাকার পরিমাণ ০-এর বেশি হতে হবে", 400);
  }
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw appError("সঠিক তারিখ দিন (YYYY-MM-DD)", 400);
  }

  const flat = await collections.flats().findOne({ _id: toObjectId(flatId) });
  if (!flat) throw appError("ফ্ল্যাট পাওয়া যায়নি", 404);

  const doc = {
    flatId: toObjectId(flatId),
    flatPlace: flat.place,
    amount: Number(amount),
    settled: 0,
    date,
    note: String(note || "").trim(),
    createdAt: new Date(),
  };

  const res = await collections.advances().insertOne(doc);
  return { ...doc, _id: res.insertedId };
}

export async function settleAdvance(id, amountToSettle) {
  if (!isValidObjectId(id)) throw appError("সঠিক আইডি দিন", 400);
  if (!isPositiveNumber(amountToSettle)) {
    throw appError("সমন্বয়ের পরিমাণ ০-এর বেশি হতে হবে", 400);
  }

  const existing = await collections.advances().findOne({ _id: toObjectId(id) });
  if (!existing) throw appError("অগ্রিমের তথ্য পাওয়া যায়নি", 404);

  const nextSettled = Math.min(
    Number(existing.amount),
    Number(existing.settled || 0) + Number(amountToSettle)
  );

  const updated = await collections.advances().findOneAndUpdate(
    { _id: toObjectId(id) },
    { $set: { settled: nextSettled, updatedAt: new Date() } },
    { returnDocument: "after" }
  );

  return updated;
}