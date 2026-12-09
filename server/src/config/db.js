import mongoose from "mongoose";
import { ENV } from "./env.js";

export async function connectDB() {
  if (!ENV.MONGODB_URI) {
    throw new Error(
      "MONGODB_URI is not set. Create server/.env from server/.env.example."
    );
  }
  await mongoose.connect(ENV.MONGODB_URI);
  console.log(`MongoDB connected: ${mongoose.connection.host}`);
}
