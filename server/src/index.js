import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import mongoose from "mongoose";
import { ENV } from "./config/env.js";
import { connectDB } from "./config/db.js";
import { isCloudinaryConfigured } from "./config/cloudinary.js";
import { errorHandler, notFound } from "./middleware/errorHandler.js";

import authRoutes from "./routes/auth.js";
import portfolioRoutes from "./routes/portfolio.js";
import projectRoutes from "./routes/projects.js";
import certificateRoutes from "./routes/certificates.js";
import postRoutes from "./routes/posts.js";
import careerRoutes from "./routes/career.js";
import uploadRoutes from "./routes/upload.js";
import contactRoutes from "./routes/contact.js";
import analyticsRoutes from "./routes/analytics.js";
import githubRoutes from "./routes/github.js";
import linkedinRoutes from "./routes/linkedin.js";
import adminDeveloperRoutes from "./routes/adminDeveloper.js";

const app = express();
app.set("trust proxy", 1);

app.use(helmet());
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || ENV.CLIENT_ORIGINS.includes(origin)) {
        return callback(null, true);
      }
      const corsErr = new Error(`CORS blocked for origin: ${origin}`);
      corsErr.statusCode = 403;
      return callback(corsErr);
    },
    credentials: true,
  })
);
app.use(express.json({ limit: "2mb" }));

const publicApiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => req.path === "/health",
  message: { message: "Too many requests. Please slow down." },
});
app.use("/api", publicApiLimiter);

app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    service: "naresh-portfolio-api",
    dbConnected: mongoose.connection.readyState === 1,
    cloudinaryConfigured: isCloudinaryConfigured(),
    timestamp: new Date().toISOString(),
  });
});

app.use("/api", (req, res, next) => {
  if (req.path === "/health") return next();
  // Public GitHub endpoints gracefully degrade without DB (skip featured overlay)
  if (req.method === "GET" && req.path.startsWith("/github/")) return next();
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      message: "Database temporarily unavailable. Please try again shortly.",
    });
  }
  return next();
});

app.use("/api/auth", authRoutes);
app.use("/api/portfolio", portfolioRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/certificates", certificateRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/career", careerRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/contact", contactRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/github", githubRoutes);
app.use("/api/linkedin", linkedinRoutes);
app.use("/api/admin", adminDeveloperRoutes);

app.use(notFound);
app.use(errorHandler);

connectDB()
  .then(() => {
    app.listen(ENV.PORT, () => {
      console.log(`Portfolio API running on http://localhost:${ENV.PORT}`);
    });
  })
  .catch((err) => {
    console.error("Failed to start server:", err.message);
    process.exit(1);
  });
