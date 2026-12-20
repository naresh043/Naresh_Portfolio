import mongoose from "mongoose";

const certificateSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    org: { type: String, required: true, trim: true },
    date: { type: String, required: true },
    category: {
      type: String,
      enum: ["tech", "other"],
      default: "tech",
    },
    tag: { type: String, default: "Certification" },
    description: { type: String, default: "" },
    img: { type: String, required: true },
    imagePublicId: { type: String, default: "" },
    credentialUrl: { type: String, default: "" },
    published: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

certificateSchema.index({ published: 1, sortOrder: 1, date: -1 });

export const Certificate = mongoose.model("Certificate", certificateSchema);
