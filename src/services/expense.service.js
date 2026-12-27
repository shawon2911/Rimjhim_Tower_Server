import { collections } from "../config/db.js";
import {
  appError,
  isPositiveNumber,
  isValidMonth,
  isValidObjectId,
  toObjectId,
} from "../utils/validators.js";

const ALLOWED_METHODS = ["নগদ", "বিকাশ", "ব্যাংক", "অন্যান্য"];

export async function listExpenses({ month, category } = {}) {
  const filter = {};
  if (month) {
    if (!isValidMonth(month)) throw appError("সঠিক মাস দিন (YYYY-MM)", 400);
    filter.month = month;
  }
  if (category && category !== "সব") {
    filter.category = category;
  }
  return collections.expenses().find(filter).sort({ date: -1, _id: -1 }).toArray();
}

export async function createExpense(payload) {
  const {
    category,
    title,
    amount,
    date,
    method = "নগদ",
    txid = "",
    receiptImage = "",
  } = payload;

  if (!String(category || "").trim()) {
    throw appError("ক্যাটাগরি নির্বাচন করুন", 400);
  }
  if (!String(title || "").trim()) {
    throw appError("খরচের বিবরণ দিন", 400);
  }
  if (!isPositiveNumber(amount)) {
    throw appError("টাকার পরিমাণ ০-এর বেশি হতে হবে", 400);
  }
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw appError("সঠিক তারিখ দিন (YYYY-MM-DD)", 400);
  }

  const safeMethod = ALLOWED_METHODS.includes(method) ? method : "অন্যান্য";

  const doc = {
    category: String(category).trim(),
    title: String(title).trim(),
    amount: Number(amount),
    date,
    month: date.slice(0, 7),
    method: safeMethod,
    txid: String(txid || "").trim(),
    receiptImage: typeof receiptImage === "string" ? receiptImage : "",
    createdAt: new Date(),
  };

  const res = await collections.expenses().insertOne(doc);
  return { ...doc, _id: res.insertedId };
}

export async function deleteExpense(id) {
  if (!isValidObjectId(id)) throw appError("সঠিক আইডি দিন", 400);
  const res = await collections.expenses().deleteOne({ _id: toObjectId(id) });
  if (res.deletedCount === 0) throw appError("খরচের তথ্য পাওয়া যায়নি", 404);
  return { deletedId: id };
}


export async function updateExpense(id, payload = {}) {
  if (!isValidObjectId(id)) throw appError("সঠিক আইডি দিন", 400);

  const patch = {};
  if (payload.category !== undefined) {
    patch.category = String(payload.category || "").trim();
  }
  if (payload.title !== undefined) {
    patch.title = String(payload.title || "").trim();
  }
  if (payload.amount !== undefined) {
    const amt = Number(payload.amount);
    if (Number.isNaN(amt) || amt < 0) {
      throw appError("সঠিক টাকার পরিমাণ দিন", 400);
    }
    patch.amount = amt;
  }
  if (payload.date !== undefined) {
    patch.date = String(payload.date || "").trim();
  }
  if (payload.method !== undefined) {
    patch.method = String(payload.method || "").trim();
  }
  if (payload.txid !== undefined) {
    patch.txid = String(payload.txid || "").trim();
  }
  if (payload.receiptImage !== undefined) {
    patch.receiptImage = String(payload.receiptImage || "").trim();
  }
  patch.updatedAt = new Date();

  const res = await collections.expenses().findOneAndUpdate(
    { _id: toObjectId(id) },
    { $set: patch },
    { returnDocument: "after" }
  );

  const updated = res?.value ?? res;
  if (!updated) throw appError("খরচের তথ্য পাওয়া যায়নি", 404);
  return updated;
}