import { collections } from "../config/db.js";
import { appError, isValidMonth } from "../utils/validators.js";
import { getConfig } from "./config.service.js";
import { getAllFlats } from "./flat.service.js";

export async function getMonthlySummary(month, { includePhone = false } = {}) {
  if (!isValidMonth(month)) {
    throw appError("সঠিক মাস দিন (YYYY-MM)", 400);
  }

  const [config, flats, payments, expenses, advances] = await Promise.all([
    getConfig(),
    getAllFlats({ includePhone }),
    collections.payments().find({}).toArray(),
    collections.expenses().find({}).toArray(),
    collections.advances().find({}).toArray(),
  ]);

  const priorPayments = payments
    .filter((p) => p.month < month)
    .reduce((sum, p) => sum + Number(p.amount || 0), 0);

  const priorExpenses = expenses
    .filter((e) => e.month < month)
    .reduce((sum, e) => sum + Number(e.amount || 0), 0);

  const carryForward = Number(config.openingBalance || 0) + priorPayments - priorExpenses;

  const monthPayments = payments.filter((p) => p.month === month);
  const monthExpenses = expenses.filter((e) => e.month === month);

  const totalCollected = monthPayments.reduce((sum, p) => sum + Number(p.amount || 0), 0);
  const totalExpenses = monthExpenses.reduce((sum, e) => sum + Number(e.amount || 0), 0);
  const balanceInHand = carryForward + totalCollected - totalExpenses;

  const advanceRemaining = advances.reduce(
    (sum, a) => sum + Math.max(0, Number(a.amount || 0) - Number(a.settled || 0)),
    0
  );

  const activeFlats = flats.filter((f) => !f.vacant);
const flatRows = activeFlats.map((flat) => {
    const flatPays = monthPayments.filter((p) => String(p.flatId) === String(flat._id));
    const paid = flatPays.reduce((sum, p) => sum + Number(p.amount || 0), 0);
    const due = Math.max(0, Number(flat.charge || 0) - paid);
    const status =
      paid >= flat.charge ? "পরিশোধিত" : paid > 0 ? "আংশিক পরিশোধিত" : "বাকি";

    // ওই মাসের সব পেমেন্টের breakdown একসাথে যোগ করা
    const breakdownMap = new Map();
    for (const p of flatPays) {
      if (Array.isArray(p.breakdown)) {
        for (const item of p.breakdown) {
          const label = String(item?.label || "").trim();
          const amount = Number(item?.amount || 0);
          if (label && amount > 0) {
            breakdownMap.set(label, (breakdownMap.get(label) || 0) + amount);
          }
        }
      }
    }
    const breakdown = Array.from(breakdownMap.entries()).map(([label, amount]) => ({
      label,
      amount,
    }));

    return {
      ...flat,
      paid,
      due,
      status,
      breakdown, // <--- এই লাইনটা যোগ হলো
      lastPayment: flatPays[flatPays.length - 1] || null,
    };
  });
  const dueFlats = flatRows.filter((f) => f.due > 0);

  const expenseByCategory = monthExpenses.reduce((acc, e) => {
    const cat = e.category || "অন্যান্য";
    acc[cat] = (acc[cat] || 0) + Number(e.amount || 0);
    return acc;
  }, {});

  return {
    month,
    buildingName: config.buildingName,
    openingBalance: Number(config.openingBalance || 0),
    carryForward,
    totalCollected,
    totalExpenses,
    balanceInHand,
    advanceRemaining,
    expenseByCategory,
    flatRows,
    dueFlats,
    paymentsCount: monthPayments.length,
    expensesCount: monthExpenses.length,
  };
}