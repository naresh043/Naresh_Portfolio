import mongoose from "mongoose";

const socialLinkSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    title: { type: String, required: true },
    handle: { type: String, default: "" },
    url: { type: String, required: true },
    img: { type: String, default: "" },
  },
  { _id: false }
);

const highlightSchema = new mongoose.Schema(
  {
    label: { type: String, required: true },
    value: { type: String, required: true },
  },
  { _id: false }
);

const profileSchema = new mongoose.Schema(
  {
    singletonKey: { type: String, default: "primary", unique: true },
    fullName: { type: String, required: true },
    brandName: { type: String, required: true },
    role: { type: String, required: true },
    tagline: { type: String, required: true },
    summary: { type: String, required: true },
    availability: { type: String, default: "Open to Full-Stack / Frontend Roles" },
    location: { type: String, default: "India" },
    expertise: { type: String, default: "MERN & Role-Based Apps" },
    email: { type: String, required: true },
    phone: { type: String, default: "" },
    resumeUrl: { type: String, default: "/nareshresume.pdf" },
    resumePublicId: { type: String, default: "" },
    avatarUrl: { type: String, default: "" },
    avatarPublicId: { type: String, default: "" },
    portfolioUrl: { type: String, default: "" },
    professions: { type: [String], default: [] },
    highlights: { type: [highlightSchema], default: [] },
    socialLinks: { type: [socialLinkSchema], default: [] },
  },
  { timestamps: true }
);

export const Profile = mongoose.model("Profile", profileSchema);
