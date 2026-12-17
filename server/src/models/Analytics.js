import mongoose from "mongoose";

const analyticsSchema = new mongoose.Schema(
  {
    metricKey: { type: String, required: true, unique: true, trim: true },
    entityType: {
      type: String,
      enum: ["project", "post", "resume"],
      required: true,
    },
    entitySlug: { type: String, default: "", trim: true },
    count: { type: Number, default: 0 },
    lastAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const Analytics = mongoose.model("Analytics", analyticsSchema);
