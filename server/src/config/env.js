import dotenv from "dotenv";

dotenv.config();

export const ENV = {
  PORT: Number(process.env.PORT) || 5000,
  NODE_ENV: process.env.NODE_ENV || "development",
  MONGODB_URI: process.env.MONGODB_URI || "",
  JWT_SECRET: process.env.JWT_SECRET || "dev-only-insecure-secret-change-me",
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "7d",
  ADMIN_EMAIL: process.env.ADMIN_EMAIL || "naresh732003@gmail.com",
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || "ChangeMeStrongPassword123!",
  CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME || "",
  CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY || "",
  CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET || "",
  CLIENT_ORIGINS: (
    process.env.CLIENT_ORIGINS ||
    "http://localhost:5173,http://localhost:4173,https://nareshsanjeeevportfolio.netlify.app"
  )
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean),
};
