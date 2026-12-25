import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { env } from "./config/env.js";
import authRoutes from "./routes/auth.routes.js";
import summaryRoutes from "./routes/summary.routes.js";
import flatRoutes from "./routes/flat.routes.js";
import paymentRoutes from "./routes/payment.routes.js";
import expenseRoutes from "./routes/expense.routes.js";
import advanceRoutes from "./routes/advance.routes.js";
import { errorHandler, notFound } from "./middlewares/error.middleware.js";

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser());

app.get("/health", (_req, res) => res.json({ ok: true, service: "rimjhim-tower-api" }));

app.use("/api/auth", authRoutes);
app.use("/api", summaryRoutes);
app.use("/api/flats", flatRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/expenses", expenseRoutes);
app.use("/api/advances", advanceRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;