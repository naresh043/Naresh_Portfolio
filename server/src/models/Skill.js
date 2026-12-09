import mongoose from "mongoose";

const skillSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    category: { type: String, default: "Frontend" },
    iconKey: { type: String, default: "react" },
    color: { type: String, default: "#EAE4D5" },
    usedIn: { type: [String], default: [] },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const architectureLayerSchema = new mongoose.Schema(
  {
    step: { type: String, required: true },
    layer: { type: String, required: true },
    accent: { type: String, default: "#E8470A" },
    title: { type: String, required: true },
    description: { type: String, required: true },
    patterns: { type: [String], default: [] },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const Skill = mongoose.model("Skill", skillSchema);
export const ArchitectureLayer = mongoose.model(
  "ArchitectureLayer",
  architectureLayerSchema
);
