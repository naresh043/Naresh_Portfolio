import mongoose from "mongoose";

const postSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true },
    title: { type: String, required: true, trim: true },
    date: { type: String, required: true },
    readTime: { type: String, default: "3 min read" },
    tags: { type: [String], default: [] },
    excerpt: { type: String, required: true },
    sections: { type: [String], default: [] },
    published: { type: Boolean, default: true },
    agreeCount: { type: Number, default: 0 },
    disagreeCount: { type: Number, default: 0 },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

postSchema.index({ published: 1, sortOrder: 1, date: -1 });

export const Post = mongoose.model("Post", postSchema);
