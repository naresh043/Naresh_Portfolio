import mongoose from "mongoose";

const numberedItemSchema = new mongoose.Schema(
  {
    num: { type: String, required: true },
    title: { type: String, required: true },
    detail: { type: String, required: true },
  },
  { _id: false }
);

const galleryItemSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, default: "" },
    caption: { type: String, default: "" },
  },
  { _id: false }
);

const projectSchema = new mongoose.Schema(
  {
    order: { type: String, required: true, default: "01" },
    slug: { type: String, required: true, unique: true, trim: true },
    title: { type: String, required: true, trim: true },
    shortTitle: { type: String, required: true, trim: true },
    badge: { type: String, default: "Full-Stack App" },
    category: { type: String, default: "MERN Full-Stack" },
    tags: { type: [String], default: [] },
    role: { type: String, default: "Full-Stack Developer" },
    period: { type: String, default: "2026" },
    specs: {
      role: { type: String, default: "Full-Stack Developer" },
      stack: { type: String, default: "" },
      architecture: { type: String, default: "" },
      year: { type: String, default: "2026" },
    },
    summary: { type: String, required: true },
    problem: { type: String, default: "" },
    solution: { type: String, default: "" },
    highlights: { type: [String], default: [] },
    features: { type: [numberedItemSchema], default: [] },
    learnings: { type: [numberedItemSchema], default: [] },
    tech: { type: [String], default: [] },
    image: { type: String, default: null },
    imagePublicId: { type: String, default: "" },
    gallery: { type: [galleryItemSchema], default: [] },
    liveUrl: { type: String, default: "" },
    repoUrl: { type: String, default: "" },
    featured: { type: Boolean, default: false },
    published: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

projectSchema.index({ published: 1, sortOrder: 1, order: 1 });

export const Project = mongoose.model("Project", projectSchema);
