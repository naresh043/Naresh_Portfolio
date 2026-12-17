import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

const numberedItemSchema = z.object({
  num: z.string().min(1),
  title: z.string().min(1),
  detail: z.string().min(1),
});

const galleryItemSchema = z.object({
  url: z.string().min(1),
  publicId: z.string().optional().default(""),
  caption: z.string().optional().default(""),
});

export const projectSchema = z.object({
  order: z.string().min(1).default("01"),
  slug: z
    .string()
    .min(2)
    .regex(/^[a-z0-9-]+$/, "Slug must contain lowercase letters, numbers, or hyphens"),
  title: z.string().min(2),
  shortTitle: z.string().min(2),
  badge: z.string().default("Full-Stack App"),
  category: z.string().default("MERN Full-Stack"),
  tags: z.array(z.string()).default([]),
  role: z.string().default("Full-Stack Developer"),
  period: z.string().default("2026"),
  specs: z
    .object({
      role: z.string().default("Full-Stack Developer"),
      stack: z.string().default(""),
      architecture: z.string().default(""),
      year: z.string().default("2026"),
    })
    .default({}),
  summary: z.string().min(10),
  problem: z.string().default(""),
  solution: z.string().default(""),
  highlights: z.array(z.string()).default([]),
  features: z.array(numberedItemSchema).default([]),
  learnings: z.array(numberedItemSchema).default([]),
  tech: z.array(z.string()).default([]),
  image: z.string().nullable().optional(),
  imagePublicId: z.string().optional().default(""),
  gallery: z.array(galleryItemSchema).default([]),
  liveUrl: z.string().optional().default(""),
  repoUrl: z.string().optional().default(""),
  featured: z.boolean().default(false),
  published: z.boolean().default(true),
  sortOrder: z.number().int().default(0),
});

export const certificateSchema = z.object({
  title: z.string().min(2),
  org: z.string().min(2),
  date: z.string().min(2),
  category: z.enum(["tech", "other"]).default("tech"),
  tag: z.string().default("Certification"),
  description: z.string().default(""),
  img: z.string().min(1),
  imagePublicId: z.string().optional().default(""),
  credentialUrl: z.string().optional().default(""),
  published: z.boolean().default(true),
  sortOrder: z.number().int().default(0),
});

export const postSchema = z.object({
  slug: z
    .string()
    .min(2)
    .regex(/^[a-z0-9-]+$/),
  title: z.string().min(3),
  date: z.string().min(2),
  readTime: z.string().default("3 min read"),
  tags: z.array(z.string()).default([]),
  excerpt: z.string().min(10),
  sections: z.array(z.string().min(1)).min(1),
  published: z.boolean().default(true),
  sortOrder: z.number().int().default(0),
});

export const voteSchema = z.object({
  type: z.enum(["agree", "disagree"]),
  voterId: z.string().max(128).optional().default(""),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2).max(120),
  contact: z.string().trim().min(5).max(160),
  subject: z.string().trim().min(2).max(200),
  message: z.string().trim().min(5).max(4000),
  emailSent: z.boolean().optional().default(false),
  botcheck: z.string().optional().default(""),
});

export const contactStatusSchema = z.object({
  status: z.enum(["new", "read", "archived"]),
});

export const analyticsHitSchema = z.object({
  entityType: z.enum(["project", "post", "resume"]),
  entitySlug: z.string().trim().max(120).optional().default("pdf"),
});

export const experienceSchema = z.object({
  role: z.string().min(2),
  company: z.string().min(2),
  type: z.string().default("Internship"),
  period: z.string().min(2),
  stack: z.array(z.string()).default([]),
  bullets: z.array(z.string()).default([]),
  sortOrder: z.number().int().default(0),
});

export const educationSchema = z.object({
  degree: z.string().min(2),
  institution: z.string().min(2),
  location: z.string().default(""),
  board: z.string().default(""),
  scoreValue: z.string().min(1),
  year: z.string().min(2),
  iconType: z.enum(["university", "graduation", "school"]).default("university"),
  sortOrder: z.number().int().default(0),
});

export const skillSchema = z.object({
  name: z.string().min(1),
  category: z.string().default("Frontend"),
  iconKey: z.string().default("react"),
  color: z.string().default("#EAE4D5"),
  usedIn: z.array(z.string()).default([]),
  sortOrder: z.number().int().default(0),
});

export const architectureLayerSchema = z.object({
  step: z.string().min(1),
  layer: z.string().min(2),
  accent: z.string().default("#E8470A"),
  title: z.string().min(2),
  description: z.string().min(5),
  patterns: z.array(z.string()).default([]),
  sortOrder: z.number().int().default(0),
});

export const profileSchema = z.object({
  fullName: z.string().min(2),
  brandName: z.string().min(2),
  role: z.string().min(2),
  tagline: z.string().min(5),
  summary: z.string().min(10),
  availability: z.string().default("Open to Full-Stack / Frontend Roles"),
  location: z.string().default("India"),
  expertise: z.string().default("MERN & Role-Based Apps"),
  email: z.string().email(),
  phone: z.string().default(""),
  resumeUrl: z.string().default("/nareshresume.pdf"),
  resumePublicId: z.string().optional().default(""),
  avatarUrl: z.string().optional().default(""),
  avatarPublicId: z.string().optional().default(""),
  portfolioUrl: z.string().optional().default(""),
  professions: z.array(z.string()).default([]),
  highlights: z
    .array(z.object({ label: z.string(), value: z.string() }))
    .default([]),
  socialLinks: z
    .array(
      z.object({
        id: z.string(),
        title: z.string(),
        handle: z.string().optional().default(""),
        url: z.string(),
        img: z.string().optional().default(""),
      })
    )
    .default([]),
});
