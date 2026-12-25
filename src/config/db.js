import { MongoClient } from "mongodb";
import { env } from "./env.js";

let client;
let db;

export async function connectDB() {
  if (db) return db;

  client = new MongoClient(env.mongoUri);
  await client.connect();
  db = client.db(env.dbName);

  // Basic indexes for fast month/flat queries
  await Promise.all([
    db.collection("flats").createIndex({ flatIndex: 1 }, { unique: true }),
    db.collection("payments").createIndex({ month: 1, flatId: 1 }),
    db.collection("expenses").createIndex({ month: 1, date: -1 }),
    db.collection("advances").createIndex({ flatId: 1, date: -1 }),
  ]);

  console.log(`Connected to MongoDB Atlas: ${env.dbName}`);
  return db;
}

export function getDB() {
  if (!db) {
    throw new Error("Database not initialized. Call connectDB() first.");
  }
  return db;
}

export const collections = {
  config: () => getDB().collection("config"),
  flats: () => getDB().collection("flats"),
  payments: () => getDB().collection("payments"),
  expenses: () => getDB().collection("expenses"),
  advances: () => getDB().collection("advances"),
};