import dns from "node:dns";
import app from "./app.js";
import { connectDB } from "./config/db.js";
import { env } from "./config/env.js";

dns.setServers(["8.8.8.8", "1.1.1.1"]);

async function start() {
  try {
    await connectDB();
    app.listen(env.port, () => {
      console.log(`Server running on http://localhost:${env.port}`);
    });
  } catch (err) {
    console.error("Failed to start server:", err.message);
    process.exit(1);
  }
}

start();