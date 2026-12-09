# Product Requirements Document v3 (`PRD3`): Dynamic Portfolio & Admin CMS Architecture

**Document Version:** 3.0 (`PRD3`)  
**Date:** December 9, 2026  
**Prepared For:** Sanjeevappa Gari Naresh (`Naresh Sanjeev`)  
**Repository:** `Naresh_Portfolio` (Current Static Version: `v3.2`)  
**Previous PRDs:** [PRD v1](./PRD.md) | [PRD v2 (`PRD2`)](./PRD2.md) | [Project Status](./project%20status.md)

---

## 1. Problem Statement & Motivation

Today (`v3.2`), all portfolio content—projects, certificates, architecture flow, experience, education, Dev Log posts, and profile/resume links—lives in static JavaScript files under `src/data/` and local folders (`photos/`, `public/certificates/`).

**Current Pain Points:**
1. **Code Edit Required for Every Update:** Earning a new certificate, shipping a new project, or publishing a Dev Log entry requires editing `.js` files, copying image assets manually, committing to Git, rebuilding Vite, and redeploying Netlify.
2. **Developer Maintenance Friction:** Managing image assets, project links, order numbers (`01`, `02`, ...), and featured toggles manually in source code slows down iteration and risks syntax/broken-link mistakes.
3. **Recruiter Value Opportunity:** Converting the portfolio into a **live full-stack dynamic application with a custom Admin CMS** eliminates redeploys *and* serves as live, verifiable proof of Naresh's **MERN Stack, REST API, JWT Security, Cloud Media Upload, and Database Modeling** skills.

---

## 2. What We Are Doing & What We Are Achieving

### 2.1 Core Objective
Transform `Naresh_Portfolio` from a static client-side site into a **Dynamic, Database-Driven Full-Stack Portfolio** with a **protected `/admin` Management Portal**, while preserving **100% of the `v3.2` editorial UI, Lenis smooth scrolling, Framer Motion choreography, and instant load speed**.

### 2.2 Measurable Outcomes ("What We Achieve")
1. **Zero-Code Content Updates:** Add, edit, reorder, hide/publish, or delete Projects, Certificates, Architecture Layers, Experience/Education entries, Dev Log articles, and Profile/Resume settings directly from `/admin`.
2. **Direct Image & PDF Uploads:** Drag-and-drop project screenshots, certificate scans, profile photo, and updated Resume PDFs directly from the browser—stored in cloud object storage (`Cloudinary`) with automatic WebP/CDN optimization.
3. **Zero Broken Screens / Zero Cold-Start Blank Pages:** Implement a **Smart Cache + Static Seed Fallback** pattern (`TanStack Query` + bundled initial snapshot) so visitors see content immediately even if a free-tier backend server is waking up.
4. **Full-Stack Showcase:** The portfolio itself becomes a production MERN + Admin CMS case study (`Admin Authentication`, `CRUD APIs`, `Media Pipeline`, `Schema Validation`, `Analytics/Draft States`).

---

## 3. Architecture Options & Recommended Approach

### 3.1 Architecture Comparison
| Option | Stack | Pros | Trade-offs |
| :--- | :--- | :--- | :--- |
| **Option A (Recommended): Custom MERN Backend + `/admin` Portal** | Node.js + Express + MongoDB Atlas + Cloudinary + React `/admin` | 100% aligned with Naresh's MERN stack; showcases real backend + JWT + Multer/Cloudinary skills to HRs; zero vendor lock-in | Requires hosting an Express API (e.g., Render / Railway / Koyeb) alongside Netlify frontend |
| **Option B (Alternative): Supabase BaaS + `/admin` Portal** | Supabase (PostgreSQL + Auth + Storage + RLS) + React `/admin` | Zero Express server to maintain; zero cold starts; built-in auth & file buckets | Shifts stack from MongoDB/Express to PostgreSQL/Supabase |
| **Option C: Managed Headless CMS (Sanity)** | Sanity Studio + GROQ API | Pre-built CMS UI without building `/admin` | Less custom full-stack showcase; external studio workflow |

> **Recommendation:** **Option A (Custom MERN Backend + `/admin` Portal + Cloudinary)** because it directly reinforces Naresh's core identity as a **MERN Stack Developer**—while using a **static fallback + query cache** so free-tier API cold starts never hurt visitor UX.

---

## 4. Technical Architecture (How We Will Build It)

```text
┌─────────────────────────────────────────────────────────────────────────┐
│                       PUBLIC PORTFOLIO (Netlify)                        │
│  Home (/) • Projects (/projects/:slug) • Architecture • About • Resume  │
│  Certificates • Dev Log • Contact • Command Palette (⌘K)                │
│                                                                         │
│  [TanStack Query Cache] ──► Fetches live JSON from REST API             │
│         └─► Instant fallback to local bundled defaults if API wakes     │
└────────────────────────────────────┬────────────────────────────────────┘
                                     │ HTTPS REST + JWT Bearer
┌────────────────────────────────────▼────────────────────────────────────┐
│                       ADMIN CMS PORTAL (/admin)                         │
│  Protected Login (/admin/login) • Dashboard Overview                    │
│  Managers: Projects | Certificates | Dev Log | Experience | Profile/CV  │
│  Drag-and-Drop Media Uploader • Draft/Publish Toggles • Reordering      │
└────────────────────────────────────┬────────────────────────────────────┘
                                     │ Authenticated Mutations
┌────────────────────────────────────▼────────────────────────────────────┐
│                    EXPRESS.JS API SERVER (server/)                      │
│  Helmet • CORS Allowlist • Rate Limiter • Zod Validation • JWT Guard    │
│  Multer Memory Upload ──► Cloudinary (Images + Resume PDF CDN)          │
│  Mongoose ODM ──────────► MongoDB Atlas                                 │
└─────────────────────────────────────────────────────────────────────────┘
```

### 4.1 Folder Structure Addition
Inside `Naresh_Portfolio`:
- `src/` — Existing Vite React frontend + new `src/services/api.js`, `src/hooks/usePortfolioData.js`, and lazy-loaded `src/pages/admin/*`.
- `server/` — Clean, modular Express + MongoDB backend:
  - `server/src/config/` (`db.js`, `cloudinary.js`, `env.js`)
  - `server/src/models/` (`User.js`, `Profile.js`, `Project.js`, `Certificate.js`, `Experience.js`, `Education.js`, `Post.js`, `Skill.js`)
  - `server/src/middleware/` (`auth.js`, `errorHandler.js`, `validate.js`, `upload.js`)
  - `server/src/controllers/` & `server/src/routes/`
  - `server/src/scripts/seed.js` — **One-command migration script** that seeds MongoDB with all existing data from `src/data/*.js` so nothing is lost on day one!

---

## 5. Database Schemas & Dynamic Modules

### 5.1 Collections (MongoDB / Mongoose)
1. **`Profile` (Singleton Document):**
   - `fullName`, `brandName`, `role`, `tagline`, `summary`, `availability`, `location`, `expertise`, `email`, `phone`, `resumePdfUrl`, `resumePublicId`, `avatarUrl`, `socialLinks[]`, `highlights[]`.
2. **`Project`:**
   - `order` (`"01"`, `"02"`...), `slug` (unique), `title`, `shortTitle`, `badge`, `category`, `tags[]`, `role`, `period`, `featured` (boolean), `published` (boolean), `specs` (`role`, `stack`, `architecture`, `year`), `summary`, `problem`, `solution`, `highlights[]`, `features[]`, `learnings[]`, `tech[]`, `imageUrl`, `imagePublicId`, `liveUrl`, `repoUrl`, `sortOrder` (number).
3. **`Certificate`:**
   - `title`, `org`, `date`, `category` (`tech` | `other`), `tag`, `description`, `imageUrl`, `imagePublicId`, `credentialUrl` (optional verification link), `published` (boolean), `sortOrder` (number).
4. **`Skill` & `ArchitectureLayer`:**
   - `Skill`: `name`, `category`, `iconKey`, `color`, `usedInProjectSlugs[]`, `sortOrder`.
   - `ArchitectureLayer`: `step`, `layer`, `accent`, `title`, `description`, `patterns[]`, `sortOrder`.
5. **`Experience` & `Education`:**
   - `Experience`: `role`, `company`, `type`, `period`, `stack[]`, `bullets[]`, `sortOrder`.
   - `Education`: `degree`, `institution`, `location`, `board`, `scoreValue`, `year`, `iconType`, `sortOrder`.
6. **`Post` (Dev Log):**
   - `slug` (unique), `title`, `date`, `readTime`, `tags[]`, `excerpt`, `sections[]` (or Markdown `content`), `published` (boolean), `agreeCount` (server-persisted!), `disagreeCount` (server-persisted!).
   - *Bonus Improvement:* Dev Log votes (`👍` / `👎`) move from browser-only `localStorage` to **real MongoDB persistence** so visitor reactions are shared across everyone!
7. **`AdminUser`:**
   - `email`, `passwordHash` (`bcryptjs`), `role` (`"admin"`), `lastLoginAt`.

---

## 6. Features to Build

### 6.1 Public Portfolio Enhancements (Dynamic Frontend)
1. **Unified Portfolio Data Hook (`useProjects`, `useCertificates`, `useProfile`, etc.):**
   - Powered by `@tanstack/react-query` with `staleTime` caching and `placeholderData` wired to existing static defaults—ensuring instant first paint with zero layout shift while seamlessly syncing live database updates.
2. **Real-Time Dev Log Reactions:**
   - Upvote/downvote Dev Log entries persisted in MongoDB (guarded by per-browser token/rate limit so reactions feel authentic).
3. **Optional Dynamic Resume PDF:**
   - Upload a new `resume.pdf` in `/admin` → Cloudinary URL updates automatically across `Home`, `Resume`, and `CommandPalette` (`⌘K`) without redeploying Netlify!

### 6.2 Protected Admin CMS Portal (`/admin`)
1. **Authentication (`/admin/login`):**
   - Clean editorial login screen matching `#0a0a0a` / `#EAE4D5` / `#E8470A`.
   - JWT authentication with `bcryptjs` verification, rate-limited login attempts, and automatic redirect if unauthenticated.
2. **Admin Dashboard Overview (`/admin`):**
   - Live counts: Published Projects, Featured Projects, Certificates, Dev Log Entries, and API/Storage health check.
   - Quick "Preview Live Site" and "Add New..." shortcuts.
3. **Projects Manager (`/admin/projects`):**
   - Create / Edit / Delete projects with full form validation (`react-hook-form` + `zod`).
   - Drag-and-drop screenshot uploader (`react-dropzone` → Cloudinary) with instant preview (or keep `Dummy Wireframe` if no image uploaded yet!).
   - Toggle `Featured on Home`, toggle `Published/Draft`, and reorder (`↑` / `↓`) project display order.
4. **Certificates Manager (`/admin/certificates`):**
   - Add new certificates in 30 seconds: upload image/scan, set title, issuer, year, category (`tech` / `other`), tag, and optional credential link.
5. **Dev Log Editor (`/admin/posts`):**
   - Create, edit, publish/unpublish Dev Log engineering notes with tag chips and auto-calculated reading time.
6. **Experience, Education & Architecture Manager (`/admin/career`):**
   - Add new internships/roles, update education details, and manage Skill Orbs / Architecture Layers.
7. **Profile & Resume Settings (`/admin/profile`):**
   - Update availability status (`Open to Work` / `Interviewing` / etc.), bio/tagline, contact info, social links, and upload a fresh Resume PDF + profile photo directly to Cloudinary.

---

## 7. Security & Reliability Requirements

1. **JWT & Password Security:** Admin passwords hashed with `bcryptjs` (cost factor 12); JWT signed with strong secret (`JWT_SECRET`) and short expiration (`7d` or access/refresh pattern).
2. **Strict Middleware Guards:** All `GET` endpoints for published content are public; all `POST`, `PATCH`, `PUT`, `DELETE`, and `upload` endpoints require valid `verifyAdmin` JWT middleware.
3. **Upload Hardening:** `multer` memory storage with strict MIME allowlist (`image/jpeg`, `image/png`, `image/webp`, `application/pdf`) and file size limits (`5MB` images, `10MB` PDF) before streaming to Cloudinary.
4. **API Hardening:** `helmet` security headers, strict `cors` allowlist (Netlify production domain + `localhost:5173`), `express-rate-limit` on `/api/auth/login` and `/api/posts/:id/vote`, and `zod` request-body validation on every mutation.
5. **Graceful Degradation (Static Fallback):** If `VITE_API_URL` is offline, slow, or not configured in a local preview, the frontend gracefully uses the local snapshot data so the portfolio never shows an empty error screen to an HR visitor.

---

## 8. Packages Plan

### 8.1 Frontend Packages (`package.json`)
| Package | Purpose | Status |
| :--- | :--- | :--- |
| `@tanstack/react-query` | Server-state caching, background sync, optimistic UI, and retry logic for dynamic API reads & admin mutations | **New (Install)** |
| `axios` | Clean HTTP client with base URL config & JWT auth interceptors | **New (Install)** |
| `react-hook-form` + `@hookform/resolvers` + `zod` | Type-safe, fast form handling & schema validation for `/admin` CRUD forms | **New (Install)** |
| `react-dropzone` | Drag-and-drop image & PDF upload UX inside `/admin` | **New (Install)** |
| `react`, `react-router-dom`, `framer-motion`, `lenis`, `tailwindcss`, `cmdk`, `sonner`, `lucide-react`, `react-icons`, `@emailjs/browser` | Existing core UI, routing, smooth scroll, motion, palette, and contact | **Keep** |

### 8.2 Backend Packages (`server/package.json`)
| Package | Purpose |
| :--- | :--- |
| `express` | REST API framework |
| `mongoose` | MongoDB Atlas ODM & schema modeling |
| `dotenv` | Environment variable management |
| `cors` | Cross-origin resource sharing allowlist |
| `helmet` | HTTP security headers |
| `express-rate-limit` | Brute-force & vote spam protection |
| `jsonwebtoken` | Stateless Admin JWT authentication |
| `bcryptjs` | Secure password hashing |
| `multer` | Multipart file upload parsing (memory storage) |
| `cloudinary` | Cloud image & PDF hosting with automatic CDN optimization |
| `zod` | Request payload validation |
| `nodemon` *(devDependency)* | Local dev auto-reload |

---

## 9. Phased Implementation Plan

### Phase 1 — Backend API & Seed Pipeline (`server/`)
- Scaffold `server/` Express + Mongoose + Cloudinary project with `.env.example`.
- Implement all Mongoose models, `verifyAdmin` JWT middleware, Zod schemas, rate limiters, and Multer + Cloudinary upload controller.
- Build CRUD routes (`/api/auth`, `/api/portfolio`, `/api/projects`, `/api/certificates`, `/api/posts`, `/api/experience`, `/api/skills`, `/api/profile`, `/api/upload`).
- Create `seed.js` script to import all existing `v3.2` static data + upload/map existing assets into MongoDB cleanly.

### Phase 2 — Frontend Data Layer & Dynamic Public Pages
- Install `@tanstack/react-query`, `axios`, `react-hook-form`, `@hookform/resolvers`, `zod`, `react-dropzone`.
- Wrap `App` in `QueryClientProvider` and build custom hooks (`useProjects`, `useProject`, `useCertificates`, `useProfile`, `usePosts`, `useAboutData`, `useSkillsData`) with static fallback support.
- Connect `Home`, `Projects`, `ProjectCaseStudy`, `Skills`, `Certificates`, `About`, `Resume`, `Blog`, `CommandPalette`, and `Footer` to live API queries.

### Phase 3 — Protected `/admin` CMS Portal
- Build lazy-loaded `/admin/login` and `/admin/*` layout (completely code-split so public visitors download 0 KB of admin UI).
- Implement full CRUD + drag-and-drop Cloudinary uploaders for Projects, Certificates, Dev Log Posts, Experience/Education, Skills/Architecture, and Profile/Resume PDF.

### Phase 4 — Verification, Security Check & Deployment Guide
- Test full CRUD cycle end-to-end (create project/certificate in `/admin` → verify instant appearance on public `/projects` & `/certificates` with zero rebuild).
- Verify static fallback mode when backend is unreachable.
- Run ESLint, Vite production build, and browser QA across desktop & mobile.
- Document deployment steps (MongoDB Atlas + Cloudinary + Render/Railway API + Netlify `VITE_API_URL`).

---

## 10. Decisions Needed Before Building `PRD3`

Please review this PRD and confirm these 4 points before we start Phase 1:
1. **Backend Architecture Choice:** Confirm **Option A (Custom Express + MongoDB + Cloudinary inside `server/` + `/admin` UI)** — or tell me if you prefer **Option B (Supabase)** instead.
2. **Backend Hosting Plan:** Will you deploy the `server/` Express API on **Render / Railway / Koyeb** (or **Vercel Serverless**), and do you already have **MongoDB Atlas** and **Cloudinary** accounts (free tiers work great)?
3. **Admin Access Scope:** Should `/admin` remain hidden from the public Navbar (accessed directly via `/admin` or a subtle footer/Command Palette link) so HRs only see the public portfolio? *(Recommended: Keep `/admin` hidden from Navbar and open directly via `/admin`.)*
4. **Media Migration:** During seeding, should existing local screenshots (`photos/project-img/*`, `public/certificates/*`) remain working as URLs immediately while *new* uploads go to Cloudinary? *(Recommended: Yes—zero breakage during transition.)*
