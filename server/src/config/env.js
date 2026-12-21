import dotenv from "dotenv";

dotenv.config();

const nodeEnv = process.env.NODE_ENV || "development";
const jwtSecret = process.env.JWT_SECRET || "";

if (
  nodeEnv === "production" &&
  (!jwtSecret || jwtSecret.length < 24 || jwtSecret.includes("insecure"))
) {
  throw new Error(
    "FATAL: JWT_SECRET must be set to a strong secret (>=24 chars) in production."
  );
}

export const ENV = {
  PORT: Number(process.env.PORT) || 5000,
  NODE_ENV: nodeEnv,
  MONGODB_URI: process.env.MONGODB_URI || "",
  JWT_SECRET: jwtSecret || "dev-only-insecure-secret-change-me",
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "7d",
  IP_HASH_SECRET: process.env.IP_HASH_SECRET || "",
  ADMIN_EMAIL: process.env.ADMIN_EMAIL || "naresh732003@gmail.com",
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || "",
  CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME || "",
  CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY || "",
  CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET || "",
  GITHUB_USERNAME: (process.env.GITHUB_USERNAME || "naresh043").trim(),
  GITHUB_TOKEN: (process.env.GITHUB_TOKEN || "").trim(),
  CLIENT_ORIGINS: (
    process.env.CLIENT_ORIGINS ||
    "http://localhost:5173,http://localhost:4173,https://nareshsanjeev.netlify.app"
  )
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean),
};
