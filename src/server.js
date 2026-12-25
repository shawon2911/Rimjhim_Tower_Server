import dns from "node:dns";
import { connectDB } from "./config/db.js";

dns.setServers(["8.8.8.8", "1.1.1.1"]);

async function start() {
  try {
    await connectDB();
    console.log("✅ DB connection test successful!");
    process.exit(0);
  } catch (err) {
    console.error("❌ DB connection failed:", err.message);
    process.exit(1);
  }
}

start();