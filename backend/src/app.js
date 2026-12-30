import express from "express";
import cors from "cors";

import { notFound, errorHandler } from "./middleware/errorHandler.js";

import authRoutes from "./routes/authRoutes.js";
import sessionTypeRoutes from "./routes/sessionTypeRoutes.js";
import bookingRoutes from "./routes/bookingRoutes.js";
import photoRoutes from "./routes/photoRoutes.js";
import userRoutes from "./routes/userRoutes.js";

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL || true,
    credentials: true,
  })
);
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/session-types", sessionTypeRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/photos", photoRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;