import { z } from "zod";

function hasControlCharsOrBackslash(value) {
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i);
    if (code < 32 || code === 127 || code === 92) {
      return true;
    }
  }
  return false;
}

function isAllowedUrl(
  raw,
  { protocols = ["http:", "https:"], allowRootRelative = false } = {}
) {
  if (typeof raw !== "string") return false;
  const trimmed = raw.trim();
  if (!trimmed) return true;
  if (hasControlCharsOrBackslash(trimmed)) return false;
  if (
    allowRootRelative &&
    trimmed.startsWith("/") &&
    !trimmed.startsWith("//")
  ) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return protocols.includes(parsed.protocol);
  } catch {
    return false;
  }
}

const httpUrlOptional = z
  .string()
  .trim()
  .refine((val) => isAllowedUrl(val, { protocols: ["http:", "https:"] }), {
    message: "Must be a valid http(s) URL or empty",
  })
  .optional()
  .default("");

const mediaUrlOptional = z
  .string()
  .trim()
  .refine(
    (val) =>
      isAllowedUrl(val, {
        protocols: ["http:", "https:"],
        allowRootRelative: true,
      }),
    { message: "Must be a valid http(s) URL or root-relative path" }
  )
  .optional()
  .default("");

const mediaUrlRequired = z
  .string()
  .trim()
  .min(1, "Media URL is required")
  .refine(
    (val) =>
      isAllowedUrl(val, {
        protocols: ["http:", "https:"],
        allowRootRelative: true,
      }),
    { message: "Must be a valid http(s) URL or root-relative path" }
  );

const socialUrlRequired = z
  .string()
  .trim()
  .min(1, "Social URL is required")
  .refine(
    (val) =>
      isAllowedUrl(val, {
        protocols: ["http:", "https:", "mailto:", "tel:"],
      }),
    { message: "Must be a valid http(s), mailto:, or tel: URL" }
  );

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
  url: mediaUrlRequired,
  publicId: z.string().optional().default(""),
  caption: z.string().optional().default(""),
});

export const projectSchema = z.object({
  order: z.string().min(1).default("01"),
  slug: z
    .string()
    .min(2)
    .regex(
      /^[a-z0-9-]+$/,
      "Slug must contain lowercase letters, numbers, or hyphens"
    ),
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
  image: z
    .union([
      z
        .string()
        .trim()
        .refine(
          (val) =>
            isAllowedUrl(val, {
              protocols: ["http:", "https:"],
              allowRootRelative: true,
            }),
          { message: "Must be a valid http(s) URL or root-relative path" }
        ),
      z.null(),
    ])
    .optional(),
  imagePublicId: z.string().optional().default(""),
  gallery: z.array(galleryItemSchema).default([]),
  liveUrl: httpUrlOptional,
  repoUrl: httpUrlOptional,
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
  img: mediaUrlRequired,
  imagePublicId: z.string().optional().default(""),
  credentialUrl: httpUrlOptional,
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

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export const contactSchema = z.object({
  name: z.string().trim().min(2).max(120),
  contact: z
    .string()
    .trim()
    .min(5)
    .max(160)
    .refine(
      (val) => {
        const digits = val.replace(/[\s+\-()]/g, "");
        return EMAIL_RE.test(val) || /^\d{7,15}$/.test(digits);
      },
      { message: "Please provide a valid email address or phone number" }
    ),
  subject: z.string().trim().min(2).max(200),
  message: z.string().trim().min(5).max(4000),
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
  iconType: z
    .enum(["university", "graduation", "school"])
    .default("university"),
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
  resumeUrl: mediaUrlOptional.transform((v) => v || "/nareshresume.pdf"),
  resumePublicId: z.string().optional().default(""),
  avatarUrl: mediaUrlOptional,
  avatarPublicId: z.string().optional().default(""),
  portfolioUrl: httpUrlOptional,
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
        url: socialUrlRequired,
        img: mediaUrlOptional,
      })
    )
    .default([]),
});

export const LINKEDIN_CATEGORIES = [
  "Professional Achievement",
  "Project Launch",
  "Technical Learning",
  "Development Update",
  "Career Update",
  "Community Contribution",
];

const GITHUB_USERNAME_RE = /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$/;
const GITHUB_REPO_NAME_RE = /^[a-zA-Z0-9._-]{1,100}$/;

function isAllowedLinkedInUrl(raw) {
  if (!isAllowedUrl(raw, { protocols: ["http:", "https:"] })) return false;
  const trimmed = raw.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.toLowerCase();
    return (
      host === "linkedin.com" ||
      host.endsWith(".linkedin.com") ||
      host === "lnkd.in"
    );
  } catch {
    return false;
  }
}

const linkedinUrlRequired = z
  .string()
  .trim()
  .min(1, "LinkedIn post URL is required")
  .max(500, "URL is too long")
  .refine(isAllowedLinkedInUrl, {
    message:
      "Must be a valid http(s) LinkedIn URL (linkedin.com or lnkd.in)",
  });

const dateInputOptional = z
  .union([z.string().trim(), z.date()])
  .optional()
  .refine(
    (val) => {
      if (val === undefined || val === "") return true;
      const d = val instanceof Date ? val : new Date(val);
      return !Number.isNaN(d.getTime());
    },
    { message: "Invalid publication date" }
  )
  .transform((val) => {
    if (val === undefined || val === "") return undefined;
    return val instanceof Date ? val : new Date(val);
  });

export const linkedinUpdateSchema = z.object({
  title: z.string().trim().max(160).optional().default(""),
  content: z
    .string()
    .trim()
    .min(5, "Update content must be at least 5 characters")
    .max(3000, "Update content must be at most 3000 characters"),
  externalUrl: linkedinUrlRequired,
  imageUrl: mediaUrlOptional,
  imagePublicId: z.string().trim().max(300).optional().default(""),
  category: z.enum(LINKEDIN_CATEGORIES).default("Development Update"),
  publishedAt: dateInputOptional,
  isPublished: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  displayOrder: z.number().int().min(0).max(9999).default(0),
});

export const linkedinUpdatePatchSchema = z
  .object({
    title: z.string().trim().max(160).optional(),
    content: z
      .string()
      .trim()
      .min(5, "Update content must be at least 5 characters")
      .max(3000, "Update content must be at most 3000 characters")
      .optional(),
    externalUrl: linkedinUrlRequired.optional(),
    imageUrl: z
      .string()
      .trim()
      .refine(
        (val) =>
          isAllowedUrl(val, {
            protocols: ["http:", "https:"],
            allowRootRelative: true,
          }),
        { message: "Must be a valid http(s) URL or root-relative path" }
      )
      .optional(),
    imagePublicId: z.string().trim().max(300).optional(),
    category: z.enum(LINKEDIN_CATEGORIES).optional(),
    publishedAt: dateInputOptional,
    isPublished: z.boolean().optional(),
    isFeatured: z.boolean().optional(),
    displayOrder: z.number().int().min(0).max(9999).optional(),
  })
  .refine((obj) => Object.keys(obj).length > 0, {
    message: "Provide at least one field to update",
  });

export const linkedinReorderSchema = z.object({
  items: z
    .array(
      z.object({
        id: z.string().trim().min(1),
        displayOrder: z.number().int().min(0).max(9999),
      })
    )
    .min(1)
    .max(200),
});

export const featuredRepoItemSchema = z.object({
  owner: z
    .string()
    .trim()
    .regex(GITHUB_USERNAME_RE, "Invalid GitHub owner username")
    .default("naresh043"),
  repoName: z
    .string()
    .trim()
    .regex(GITHUB_REPO_NAME_RE, "Invalid GitHub repository name"),
  githubRepoId: z.number().int().positive().nullable().optional().default(null),
  isFeatured: z.boolean().default(true),
  isVisible: z.boolean().default(true),
  displayOrder: z.number().int().min(0).max(9999).default(0),
  customLabel: z.string().trim().max(80).optional().default(""),
  customDescription: z.string().trim().max(300).optional().default(""),
});

export const featuredReposUpdateSchema = z
  .object({
    username: z
      .string()
      .trim()
      .regex(GITHUB_USERNAME_RE, "Invalid GitHub username")
      .optional(),
    repos: z.array(featuredRepoItemSchema).max(200),
  })
  .superRefine((data, ctx) => {
    const seen = new Set();
    data.repos.forEach((repo, idx) => {
      const key = `${repo.owner}/${repo.repoName}`.toLowerCase();
      if (seen.has(key)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["repos", idx, "repoName"],
          message: `Duplicate repository entry: ${repo.owner}/${repo.repoName}`,
        });
      }
      seen.add(key);
    });
  });
