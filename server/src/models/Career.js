import mongoose from "mongoose";

const experienceSchema = new mongoose.Schema(
  {
    role: { type: String, required: true },
    company: { type: String, required: true },
    type: { type: String, default: "Internship" },
    period: { type: String, required: true },
    stack: { type: [String], default: [] },
    bullets: { type: [String], default: [] },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const educationSchema = new mongoose.Schema(
  {
    degree: { type: String, required: true },
    institution: { type: String, required: true },
    location: { type: String, default: "" },
    board: { type: String, default: "" },
    scoreValue: { type: String, required: true },
    year: { type: String, required: true },
    iconType: {
      type: String,
      enum: ["university", "graduation", "school"],
      default: "university",
    },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const Experience = mongoose.model("Experience", experienceSchema);
export const Education = mongoose.model("Education", educationSchema);
