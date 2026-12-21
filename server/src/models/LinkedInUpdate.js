import mongoose from "mongoose";

export const LINKEDIN_CATEGORIES = [
  "Professional Achievement",
  "Project Launch",
  "Technical Learning",
  "Development Update",
  "Career Update",
  "Community Contribution",
];

const linkedInUpdateSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      default: "",
      trim: true,
      maxlength: 160,
    },
    content: {
      type: String,
      required: true,
      trim: true,
      maxlength: 3000,
    },
    externalUrl: {
      type: String,
      required: true,
      trim: true,
    },
    imageUrl: {
      type: String,
      default: "",
      trim: true,
    },
    imagePublicId: {
      type: String,
      default: "",
    },
    category: {
      type: String,
      enum: LINKEDIN_CATEGORIES,
      default: "Development Update",
    },
    publishedAt: {
      type: Date,
      default: Date.now,
    },
    isPublished: {
      type: Boolean,
      default: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    displayOrder: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

linkedInUpdateSchema.index({
  isPublished: 1,
  isFeatured: -1,
  displayOrder: 1,
  publishedAt: -1,
});

export const LinkedInUpdate = mongoose.model(
  "LinkedInUpdate",
  linkedInUpdateSchema
);
