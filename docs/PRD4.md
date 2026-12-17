# Product Requirements Document v4 (`PRD4`): Bug Fixes, CMS Parity & Full-Stack Showcase Upgrades

**Document Version:** 4.0 (`PRD4`)  
**Date:** December 17, 2026  
**Prepared For:** Sanjeevappa Gari Naresh (`Naresh Sanjeev`)  
**Repository:** `Naresh_Portfolio` (`v4.4` → `v5.0`)  
**Frontend Target:** Netlify (`https://nareshsanjeev.netlify.app/`)  
**Backend Target:** Render (`server/` Express + MongoDB Atlas + Cloudinary)  
**Previous PRDs:** [PRD v1](./PRD.md) | [PRD v2](./PRD2.md) | [PRD v3](./PRD3.md) | [Project Status](./project%20status.md)

---

## 1. Objectives

Following the completion of `PRD3` (`v4.4`), a full-codebase audit identified UX, security, data-sync, and Admin CMS gaps alongside high-value full-stack enhancements to complete before the LinkedIn launch:

1. **Resolve all verified frontend, backend, data, and UX bugs** (XSS link sanitization across all project views, Lenis modal scroll-locking, skill orb placement, empty case-study section guards, PDF preview resilience, and missing project URLs).
2. **Deliver complete Admin CMS parity** so every public collection (Project features/learnings/galleries, Certificate verification links, Experience/Education/Architecture CRUD, Profile highlights/socials) is editable without touching source code.
3. **Ship high-signal MERN showcase features** for recruiters and developers:
   - **MongoDB Contact Inbox** (`POST /api/contact` + `/admin` Inbox tab) alongside EmailJS.
   - **Shareable Dev Log Articles (`/blog/:slug`)** with fenced code blocks, copy-code controls, SEO `BlogPosting` JSON-LD, and server-side vote deduplication.
   - **Multi-Image Project Galleries** on Case Studies (`/projects/:slug`) with lightbox inspection.
   - **Lightweight Portfolio Counters** (Project Case Study views, Dev Log reads, Resume PDF downloads) persisted in MongoDB and surfaced in `/admin`.
   - **Live API Status Badge** reflecting live Express + MongoDB + Cloudinary connectivity vs. static snapshot fallback.

---

## 2. Part 1 — Bug Fixes Scope

| Area | Bug / Gap | Fix |
| :--- | :--- | :--- |
| **Project URLs** | `ConnectMeet`, `HomeBuild Tracker`, and `Make My Marriage` have empty `liveUrl`/`repoUrl` in `src/data/projects.js` and `seed.js` despite URLs existing in `docs/moreProjects.md`. | Sync verified live & GitHub URLs into `src/data/projects.js` and `server/src/scripts/seed.js`. |
| **XSS Sanitization** | Spotlight view & Quick View modal in `Projects.jsx` render `liveUrl`/`repoUrl` without `getSafeHref`, and Spotlight omits GitHub `Code`. | Apply `getSafeHref(...)` across all project links and add GitHub `Code` button to Spotlight view. |
| **Dynamic Categories** | `Projects.jsx` uses static `PROJECT_CATEGORIES`, hiding custom categories created in `/admin`. | Derive category filter tabs dynamically from loaded project `category` and `tags`. |
| **Lenis + Modals** | `LenisProvider` only pauses for `CommandPalette`, causing background wheel/touch conflict inside Projects Quick View, Certificate Lightbox, and Dev Log modals. | Add `data-lenis-prevent`, pause Lenis (`stop()`/`start()`), and lock `body` overflow while any modal is open. |
| **Modal URL Keying** | Quick View uses `?project=<id>` (Mongo `_id` when live) and wipes all query params on close. | Key `?project=` by `project.slug` and delete only `project` param on close. |
| **Case Study Guards** | `ProjectCaseStudy.jsx` renders empty `WHAT WAS ENGINEERED` / `KEY LEARNINGS` headers when `features`/`learnings` are `[]`. | Conditionally render sections only when items exist; add editors in `ProjectsManager.jsx`. |
| **Mobile Scroll Perf** | `Certificates.jsx` nests 4 scroll/motion wrappers per card (`16+` simultaneous `useScroll` hooks). | Streamline grid cards to `ScrollReveal` + `SpotlightCard` while keeping `ScrollScaleStage` for primary stages. |
| **Skill Orb Layout** | `Skills.jsx` uses random placement (`tries < 160`) that can collide as skills grow; 0-project skills show empty box. | Replace with deterministic non-overlapping grid/radial placement on desktop and clean empty-state message. |
| **Dynamic Profile/Resume** | `Home.jsx` & `Resume.jsx` hardcode GitHub/LinkedIn URLs; `Resume.jsx` renders only `experience[0]`/`education[0]` and static `RESUME_SKILLS`. | Read social links from `profile.socialLinks`, render full Experience/Education lists + dynamic skills, and handle Cloudinary PDF `iframe` fallback cleanly. |
| **About Tech Stack** | `About.jsx` omits `exp.stack` tags; `experience.js` still mentions GSAP; `Home.jsx` hardcodes `2026` watermark & 4:3 portrait dimensions. | Render `exp.stack` pills, remove GSAP copy, use dynamic year, and set accurate square/object-cover image dimensions. |
| **Cloudinary Cleanup** | `PUT /api/career/profile` leaves orphaned Cloudinary assets when replacing avatar/resume PDF. | Delete previous `avatarPublicId` / `resumePublicId` from Cloudinary on replacement. |
| **Repo Hygiene** | `README.md` uses typo domain `nareshsanjeeevportfolio.netlify.app`; `env.js` needs `trust proxy` for Render rate limiting. | Update `README.md` URLs and enable `app.set("trust proxy", 1)` in Express. |

---

## 3. Part 2 — New Features & Enhancements

### 3.1 Contact Inquiries Inbox (`/contact` + `/admin` Inbox)
- **Model (`server/src/models/ContactMessage.js`):** `name`, `contact`, `subject`, `message`, `status` (`new` | `read` | `archived`), `emailSent` (boolean), `ipHash`, `createdAt`.
- **API (`server/src/routes/contact.js`):**
  - `POST /api/contact` (public, rate-limited `5 req / 15 min`, Zod-validated, honeypot `botcheck` rejected silently).
  - `GET /api/contact`, `PATCH /api/contact/:id/status`, `DELETE /api/contact/:id` (protected by `verifyAdmin`).
- **Frontend:** `Contact.jsx` saves the inquiry to MongoDB (if `VITE_API_URL` is configured) **and** sends via EmailJS, succeeding cleanly if MongoDB saves even when EmailJS is unconfigured/throttled. `/admin` gains an **Inbox** tab with unread count badge, status filters, and delete actions.

### 3.2 Shareable Dev Log (`/blog/:slug`) + Fenced Code Blocks + Deduplicated Votes
- **Dedicated Article Route (`/blog/:slug`):** New `BlogPost.jsx` page with sticky reading progress bar, copy-link button, Prev/Next post navigation, and `BlogPosting` + `BreadcrumbList` JSON-LD via `PageMeta.jsx`.
- **Code Block Renderer:** Shared `DevLogContent.jsx` supporting ```` ```lang ```` fenced code blocks with syntax header, copy button, bullet lists, and inline `` `code` `` chips.
- **Vote Deduplication:** Server-side `PostVote` model (`postId` + `voterHash` unique compound index) prevents duplicate votes per visitor/IP hash without double-counting with `localStorage`.

### 3.3 Multi-Image Project Galleries
- **Schema:** Extend `Project` (`server/src/models/Project.js` and `validators/schemas.js`) with `gallery: [{ url, publicId, caption }]`.
- **Admin UI:** Multi-image drag-and-drop uploader & caption editor in `ProjectsManager.jsx` with Cloudinary cleanup on remove/delete.
- **Public UI:** Thumbnail gallery grid + interactive Lightbox modal on `ProjectCaseStudy.jsx`.

### 3.4 Lightweight Portfolio Counters (Views & Resume Downloads)
- **Model (`server/src/models/Analytics.js`):** Keyed counters (`metricKey`, `entityType`, `entitySlug`, `count`, `lastAt`) tracking:
  - Case study page views (`project:<slug>`)
  - Dev Log reads (`post:<slug>`)
  - Resume PDF downloads (`resume:pdf`)
- **API (`server/src/routes/analytics.js`):**
  - `POST /api/analytics/hit` (public, rate-limited, Zod-validated).
  - `GET /api/analytics/summary` (admin-only summary for `/admin` Overview).
- **Frontend:** Session-deduplicated hit beacons on `ProjectCaseStudy.jsx`, `BlogPost.jsx`, and Resume PDF downloads; subtle view pill on Case Studies/Dev Log when DB counts exist; full breakdown in `AdminDashboard.jsx`.

### 3.5 Complete Admin CMS Editors & Live API Status Badge
- **`ProjectsManager.jsx`:** Add `features[]` and `learnings[]` dynamic row editors, `gallery[]` manager, `specs.stack` input, auto-slug generator, and remove the 12-skill slice cap.
- **`CertificatesManager.jsx`:** Add `credentialUrl` input and `published` toggle; render `"Verify Credential ↗"` on public `Certificates.jsx`.
- **`CareerManager.jsx`:** Add **Edit** mode for Experience & Skills, plus full CRUD UI for **Education** and **Architecture Layers**.
- **`ProfileManager.jsx`:** Add editors for `highlights[]`, `professions[]`, and GitHub/LinkedIn/WhatsApp links.
- **Live API Status Badge:** Non-intrusive status indicator in `Footer.jsx` (and `/skills` header) querying `/api/health` (`LIVE API • MONGODB` vs `STATIC SNAPSHOT` fallback).

---

## 4. Verification Plan
1. Verify `npx eslint .` passes with 0 errors.
2. Verify `npm run build` succeeds cleanly with chunking intact.
3. Verify `server/` syntax checks (`node --check`) and test database seeding / health endpoint against the configured `.env` and `server/.env`.
