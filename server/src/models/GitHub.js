import mongoose from "mongoose";

const githubConfigSchema = new mongoose.Schema(
  {
    singletonKey: {
      type: String,
      required: true,
      unique: true,
      default: "primary",
    },
    username: {
      type: String,
      required: true,
      trim: true,
      default: "naresh043",
    },
  },
  { timestamps: true }
);

const featuredRepoSchema = new mongoose.Schema(
  {
    owner: {
      type: String,
      required: true,
      trim: true,
      default: "naresh043",
    },
    repoName: {
      type: String,
      required: true,
      trim: true,
    },
    repoKey: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    githubRepoId: {
      type: Number,
      default: null,
    },
    isFeatured: {
      type: Boolean,
      default: true,
    },
    isVisible: {
      type: Boolean,
      default: true,
    },
    displayOrder: {
      type: Number,
      default: 0,
    },
    customLabel: {
      type: String,
      default: "",
      trim: true,
      maxlength: 80,
    },
    customDescription: {
      type: String,
      default: "",
      trim: true,
      maxlength: 300,
    },
  },
  { timestamps: true }
);

featuredRepoSchema.index({ isFeatured: 1, displayOrder: 1 });
featuredRepoSchema.index({ isVisible: 1, displayOrder: 1 });

export const GitHubConfig = mongoose.model("GitHubConfig", githubConfigSchema);
export const FeaturedRepo = mongoose.model("FeaturedRepo", featuredRepoSchema);
