import { ObjectId } from "mongodb";

export function isValidObjectId(id) {
  return ObjectId.isValid(id) && String(new ObjectId(id)) === id;
}

export function toObjectId(id) {
  return new ObjectId(id);
}

export function isValidMonth(month) {
  return typeof month === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(month);
}

export function isPositiveNumber(val) {
  const num = Number(val);
  return Number.isFinite(num) && num > 0;
}

export function isNonNegativeNumber(val) {
  const num = Number(val);
  return Number.isFinite(num) && num >= 0;
}

export function appError(message, statusCode = 400) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}