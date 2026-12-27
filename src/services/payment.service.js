import { collections } from "../config/db.js";
import {
  appError,
  isPositiveNumber,
  isValidMonth,
  isValidObjectId,
  toObjectId,
} from "../utils/validators.js";

export async function listPayments(month) {
  const filter = month ? { month } : {};
  if (month && !isValidMonth(month)) {
    throw appError("সঠিক মাস দিন (YYYY-MM)", 400);
  }
  return collections.payments().find(filter).sort({ date: -1, _id: -1 }).toArray();
}

export async function createPayment(payload) {
  const { flatId, payer, amount, date, note = "" } = payload;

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
    month: date.slice(0, 7),
    date,
    payer: String(payer || flat.owner).trim(),
    amount: Number(amount),
    note: String(note || "").trim(),
    breakdown: Array.isArray(payload.breakdown) ? payload.breakdown : [],
    createdAt: new Date(),
  };

  const res = await collections.payments().insertOne(doc);
  return { ...doc, _id: res.insertedId };
}

export async function deletePayment(id) {
  if (!isValidObjectId(id)) throw appError("সঠিক আইডি দিন", 400);
  const res = await collections.payments().deleteOne({ _id: toObjectId(id) });
  if (res.deletedCount === 0) throw appError("জমার তথ্য পাওয়া যায়নি", 404);
  return { deletedId: id };
}