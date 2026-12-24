# Product Requirements Document v5 (`PRD5`): NARESH.DEV — Consolidated Baseline & Platform Roadmap

**Document Version:** 5.1 (`PRD5` — Consolidated Baseline + Phase 7 Developer Activity & Social Integration)  
**Last Updated:** December 20, 2026  
**Product Name:** `NARESH.DEV` (Naresh Sanjeev Portfolio)  
**Repository:** `Naresh_Portfolio` (`package.json` version `1.0.0`, internal baseline `v5.1.1` @ `c82d7f6` + Phase 7 working-tree implementation)  
**Branch / Commit Baseline:** `dev` @ `c82d7f6`  
**Frontend Deployment Target:** Netlify (`https://nareshsanjeev.netlify.app/`)  
**Backend Deployment Target:** Render (`server/` Express + MongoDB Atlas + Cloudinary)  
**Preserved Historical Documents:** [PRD v1](./PRD.md) | [PRD v2 (`PRD2`)](./PRD2.md) | [PRD v3](./PRD3.md) | [PRD v4](./PRD4.md) | [Legacy Status](./project%20status.md) | [Project URLs](./moreProjects.md)  
**Companion Live Tracker:** [project-status.md](./project-status.md) | **Phase 7 Technical Architecture:** [developer-activity-architecture.md](./developer-activity-architecture.md)

> **Documentation Note:** `latest.md` did not exist in the repository or git history, and `docs/PRD4.md` already existed (covering `v4.4 → v5.0`). With owner approval, this consolidated document is saved as `docs/PRD5.md` alongside `docs/project-status.md` so all prior documentation remains completely unmodified.

---

## 1. Document Evolution & Historical Reconciliation

### 1.1 Prior PRD Summary
| Document | Date | Scope | Disposition in `PRD5` |
| :--- | :--- | :--- | :--- |
| [PRD.md](./PRD.md) (v1.0) | Dec 8, 2026 | Basic Vite rebuild, `BrowserRouter`, Tailwind v4, `cmdk`, `sonner`, data centralization, removing legacy template bugs | **Superseded / Implemented** (except Gallery, later removed) |
| [PRD2.md](./PRD2.md) (v2.0) | Dec 8, 2026 | Editorial `#0a0a0a` / `#EAE4D5` / `#E8470A` overhaul, `Barlow Condensed`/`Barlow`/`JetBrains Mono`, Lenis, Framer Motion v12, Case Studies, GSAP removal | **Implemented & Preserved** as brand identity baseline |
| [PRD3.md](./PRD3.md) (v3.0) | Dec 9, 2026 | Custom MERN backend (`server/`), MongoDB Atlas, Cloudinary uploads, JWT `/admin` CMS, static snapshot fallback | **Implemented in code**; live runtime & hosting `NEEDS VERIFICATION` |
| [PRD4.md](./PRD4.md) (v4.0) | Dec 17, 2026 | Bug fixes, CMS parity, Contact Inbox, `/blog/:slug` + code blocks + `PostVote`, multi-image galleries, hit counters, live API badge | **Implemented in code**; live badge removed from public UI in `v5.1` |
| Commit `8049db3` (`v5.1`) | Dec 20, 2026 | Phase 2 Stabilization: security hardening, bug fixes, WCAG AA accessibility, certificate optimization, non-blocking preloader, `AdminLogin` bundle reduction | **Current Repository Baseline** |

### 1.2 Conflicts & Outdated Requirements Resolved
1. **Domain URL typo:** `PRD.md` referenced `https://nareshsanjeev.netlify.app/` (triple `e`). Verified canonical production URL across `index.html`, `robots.txt`, `sitemap.xml`, `PageMeta.jsx`, and `src/data/profile.js` is **`https://nareshsanjeev.netlify.app/`**.
2. **Color palette shift:** `PRD.md` referenced cyan/blue accents (`#06b6d4`), and `README.md` still shows `#00FFD5` / `#6366f1`. Verified brand identity since `PRD2.md` is matte obsidian (`#0a0a0a`), warm cream (`#EAE4D5`), and vermilion orange (`#E8470A`, darkened to `#c83a06` for WCAG AA white-text buttons).
3. **Gallery & GSAP:** `PRD.md` planned rebuilding `Gallery` and keeping `gsap`. `PRD2.md` removed both (`Gallery` deleted; `gsap`/`d3`/`emailjs-com` uninstalled). Neither is part of the current product.
4. **Public API Status Badge:** `PRD4.md` added a live API status badge to `Footer.jsx` and `Skills.jsx`. In `v5.1` (`8049db3`), that badge was intentionally removed from public visitor views so `"API SLEEPING • FALLBACK"` never alarms recruiters; API/DB/Cloudinary diagnostics live inside `/admin`.
5. **Admin Form Library:** `PRD3.md` specified `react-hook-form` + `zod` for all `/admin` CRUD forms. Actual implementation only used RHF + Zod in `AdminLogin.jsx` (125.92 kB chunk). In `v5.1`, `AdminLogin.jsx` switched to lightweight inline validation (`5.43 kB` chunk) while keeping server-side Zod v3 authoritative; root `react-hook-form`, `@hookform/resolvers`, and `zod` v4 remain installed in `package.json` pending cleanup or future schema unification.
6. **Project URLs & Docs Drift:** `src/data/projects.js` comments and `docs/project status.md` still describe `ConnectMeet`, `HomeBuild Tracker`, and `Make My Marriage` URLs as pending, even though all 5 projects already have `liveUrl` and `repoUrl` populated in both `src/data/projects.js` and `server/src/scripts/seed.js`.
7. **Hero Location Telemetry:** `Home.jsx` previously displayed hardcoded Anantapuram coordinates (`14.6819° N • 77.6006° E`) while `profile.js` and `index.html` JSON-LD list `Bengaluru, India`. Updated in `v5.1` to render `{profile.location || "Bengaluru, India"}`.
8. **Upload Size Limits:** `PRD3.md` mentioned `5MB` images / `10MB` PDFs; actual `server/src/middleware/upload.js` enforces a uniform `10 MB` limit for all allowed types (`JPG`, `PNG`, `WebP`, `PDF`), now paired with magic-byte verification.
9. **Contact Rate Limit:** `PRD4.md` documented `5 req / 15 min`; actual `server/src/routes/contact.js` enforces `8 req / 15 min` alongside a global `/api` limiter (`120 req / min`).
10. **Certificate Count & `public/certs/`:** `PRD.md` referenced merging `public/certs/`; that folder was removed during cleanup. Verified active catalog is **8 certificates** in `public/certificates/`.
11. **Academic Score Reconciliation:** `PRD.md` noted conflicting B.Tech scores (`7.95`, `7.5`, `72%`). Verified repository baseline uses **`7.95 CGPA`** across `src/data/experience.js` and `src/data/profile.js`.
12. **Auth Fallback & `emailSent`:** `PRD3.md`/`PRD4.md` allowed a default `ADMIN_PASSWORD` and client-supplied `emailSent` boolean. In `v5.1`, default `ADMIN_PASSWORD` fallback was removed (seed requires `>= 12` chars) and `POST /api/contact` always persists `emailSent: false`.

---

## 2. Product Overview

### 2.1 Vision & Positioning
`NARESH.DEV` is a **full-stack developer portfolio and database-driven professional showcase platform** representing **Naresh Sanjeev (Sanjeevappa Gari Naresh)** as a **MERN Stack Developer & Frontend Engineer** specializing in React.js, Redux Toolkit, RTK Query, Node.js, Express.js, MongoDB, REST APIs, JWT authentication, and Role-Based Access Control (RBAC).

- **Today (`v5.1`):** An editorial, database-backed MERN portfolio with a protected `/admin` headless CMS, graceful static-snapshot fallback, 5 documented projects with case-study routes, 8 verified certificates, Dev Log with code blocks, Contact Inbox, security hardening, accessibility improvements, and optimized static assets.
- **Target (`v6.0`):** A credible, continuously updated **engineering platform** combining deep diagram-backed case studies, an interactive 4-role RBAC demo, verified cached GitHub activity, CMS-curated LinkedIn milestones, route-level social OG previews, automated tests/CI, and reproducible deployment configuration.

### 2.2 Product Objectives
1. Demonstrate real full-stack MERN & RBAC engineering within the first 10 seconds without sacrificing recruiter usability.
2. Eliminate code redeploys for routine updates (projects, certificates, Dev Log notes, experience, resume PDF, profile).
3. Present only **verifiable** engineering evidence—zero fake skill percentages, fabricated metrics, or brittle scraped feeds.
4. Maintain fast loading, mobile responsiveness, keyboard/screen-reader accessibility, and defensive security.

### 2.3 Problems Solved
- Recruiters bouncing on generic templates or static sites that lack depth, proof of backend skill, or working contact channels.
- High maintenance friction from editing source arrays and redeploying Netlify for every new project/certificate.
- Blank screens when free-tier backend APIs sleep (solved via instant static snapshot hydration).
- Login-gated demo friction for enterprise-style projects (planned via read-only demo guidance and interactive RBAC simulator).

### 2.4 Target Users & Personas
| Persona | Goals | Primary Journeys |
| :--- | :--- | :--- |
| **Tech Recruiter / HR** | Confirm MERN stack fit, AlterSquare internship, availability, resume, and contact details in <30s | `/` → `/resume` (Download PDF) → `/contact` (or Copy Email / `⌘K`) |
| **Engineering Manager / Tech Lead** | Judge architecture, code structure, security practices, API/RBAC depth, and live deployments | `/` → `/projects/:slug` → `/skills` (Architecture) → `/blog/:slug` → GitHub repo |
| **Client / Collaborator** | Verify visual craft, mobile responsiveness, and communication reliability | `/` → `/projects` → `/certificates` → `/contact` form |
| **Site Owner (Admin)** | Publish/update portfolio content, review contact inquiries, monitor basic engagement counters | `/admin/login` → `/admin` (CRUD managers, Cloudinary uploads, Inbox triage) |

### 2.5 Visual & Product Principles
- **Preserved Brand Identity:** Deep obsidian (`#0a0a0a`), vermilion orange (`#E8470A` / `#c83a06` on white-text buttons), warm cream (`#EAE4D5`), Barlow Condensed + Barlow + JetBrains Mono, minimal dot-grid/reticle accents, purposeful restrained motion.
- **Core Principles:** Extend before rebuilding; zero fabricated statistics; graceful loading/empty/error/fallback states; strict separation of public showcase and private admin analytics; no unnecessary dependencies; mobile-first accessibility.

---

## 3. Existing Product Features (Verified Baseline @ `8049db3`)

> Note: Code-level existence is distinguished from **live runtime verification**. MongoDB Atlas, Cloudinary, EmailJS, Render hosting, and external project links remain **`NEEDS VERIFICATION`** against live services.

| Feature ID | Feature | Purpose & Current Implementation | Key Files | API / DB Deps | Limitations & Proposed Improvements |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `PORT-001` | Editorial Design System & Shell | `#0a0a0a`/`#EAE4D5`/`#E8470A` tokens, `--nav-height: 60px`, skip link, `:focus-visible`, `ErrorBoundary`, non-blocking `BootPreloader`, `CustomCursor`, `ScrollProgressBar`, `LenisProvider` | `src/index.css`, `src/App.jsx`, `src/components/Navbar.jsx`, `src/components/layout/Footer.jsx`, `src/components/motion/*` | None | `CurvedLoop.jsx` is misnamed (renders icon orbit); 10 untouched files have Prettier drift. |
| `PORT-002` | Homepage & 4-Act Scroll Journey | Hero (portrait, `ScrambleText`, CTAs, availability, `profile.location`), Selected Work (with fallback to 3 published projects if none featured), pinned 3-stage Stack Breakdown (`role="tablist"`), Philosophy word reveal, interactive Contact rows | `src/pages/Home.jsx`, `src/components/helpers/CurvedLoop.jsx` | `GET /api/portfolio` (with static fallback) | File is 979 lines; hero tagline appends hardcoded text after `{profile.tagline}`. |
| `PORT-003` | About, Experience & Education | Bio narrative, 3 core pillars, scroll-scrubbed timeline for AlterSquare 5-month internship (with tech stack pills) and 3 education entries (`7.95 CGPA` B.Tech, Diploma, SSC) | `src/pages/About.jsx`, `src/data/experience.js` | `GET /api/portfolio` (`Experience`, `Education`) | Add direct link to AlterSquare certificate on timeline card and expand learning milestones. |
| `PORT-004` | System Architecture & Skills | 4-stage request-to-persistence blueprint (`/skills` & `/architecture` alias) + 15 interactive traceability orbs linking skills to projects | `src/pages/Skills.jsx`, `src/data/skills.js` | `GET /api/portfolio` (`Skill`, `ArchitectureLayer`) | Lacks categorized grouping (Frontend / State / Backend / DB / Security / Tools) → see `SKILL-001`. |
| `PORT-005` | Certificates Gallery | 8 verified certificates (`tech`/`other` tabs), search, keyboard-navigable lightbox with `useDialogFocus`, optional credential verification link | `src/pages/Certificates.jsx`, `src/data/certificates.js`, `public/certificates/*` | `GET /api/portfolio` (`Certificate`) | Assets optimized (`1.88 MB`), still JPG/PNG rather than WebP/AVIF. |
| `PORT-006` | Resume / CV & PDF Viewer | Print-ready executive snapshot, full experience/education/projects/skills, Download/Open/Print controls, inline PDF iframe (Google Docs Viewer for remote PDFs), mobile fallback | `src/pages/Resume.jsx`, `public/nareshresume.pdf` | `GET /api/portfolio`, `POST /api/analytics/hit` | Google Docs Viewer can fail intermittently for remote PDFs; no role-tailored view yet. |
| `PORT-007` | Contact & MongoDB Inbox | Dual EmailJS + `POST /api/contact` submission, `mailto:` fallback, honeypot `botcheck`, rate limit (`8/15m`), `aria-live` status, Admin Inbox triage (`new`/`read`/`archived`), HMAC IP hash | `src/pages/Contact.jsx`, `src/components/admin/InboxManager.jsx`, `server/src/routes/contact.js`, `server/src/models/ContactMessage.js` | `POST /api/contact`, EmailJS | Server-side `emailSent` always stored `false` (no backend mail sender); live EmailJS/DB delivery `NEEDS VERIFICATION`; no inline per-field errors. |
| `PORT-008` | Command Palette & Navigation | `⌘K`/`Ctrl+K` `cmdk` palette searching routes, projects, Dev Log notes, copy email, download PDF, social links; accessible mobile drawer | `src/components/layout/CommandPalette.jsx`, `src/components/Navbar.jsx` | `usePortfolioData` | Could add filter-by-tech quick actions. |
| `PORT-009` | Dev Log (`/blog`, `/blog/:slug`) | List + Quick Read modal + shareable article pages, fenced code blocks with copy button, tag filter, prev/next nav, `BlogPosting` JSON-LD, error-safe voting (`usePostVote`) + server `PostVote` unique index | `src/pages/Blog.jsx`, `src/pages/BlogPost.jsx`, `src/components/blog/DevLogContent.jsx`, `src/hooks/usePostVote.js`, `server/src/routes/posts.js` | `GET /api/posts`, `POST /api/posts/:id/vote` | `datePublished` uses bare year (`"2025"`) instead of ISO-8601; live DB voting `NEEDS VERIFICATION`. |
| `PROJ-001` | Projects Showcase | 5 projects with dynamic category/tag tabs, search, Grid/Spotlight toggle, Quick View modal (`?project=<slug>`), `getSafeHref` links, `useModalLock` + `useDialogFocus` | `src/pages/Projects.jsx`, `src/data/projects.js` | `GET /api/portfolio` (`Project`) | Filters (`category`, `query`, `viewMode`) not synced to URL search params. |
| `PROJ-002` | Project Case Studies & Galleries | Dedicated `/projects/:slug`, sticky progress bar, specs table, Challenge/Solution, Features, Learnings, Gallery lightbox, view counter, Next Project, `SoftwareApplication`/`SoftwareSourceCode` JSON-LD | `src/pages/ProjectCaseStudy.jsx`, `server/src/models/Project.js` | `GET /api/portfolio`, `POST /api/analytics/hit` | Seeded projects have `gallery: []` and no architecture diagrams yet (`PROJ-003`). |
| `CMS-001` | Express API & Static Fallback | Aggregated `GET /api/portfolio`, modular routes, Mongoose 8 (10 models), `helmet`, CORS 403, global + route rate limits, TanStack Query instant static fallback (`src/data/*`) | `server/src/index.js`, `server/src/routes/*`, `server/src/models/*`, `src/hooks/usePortfolioData.js`, `src/services/api.js` | MongoDB Atlas | Render free-tier cold start causes 12s axios timeout before fallback; live API `NEEDS VERIFICATION`. |
| `CMS-002` | Admin Auth & `/admin` Portal | JWT + `bcryptjs` (cost 12), rate-limited login (`15/15m`), `verifyAdmin` guard, code-split `/admin/login` (`5.43 kB`) & `/admin` (`105.61 kB`), Lenis disabled on admin routes | `src/context/AuthContext.jsx`, `src/pages/admin/AdminLogin.jsx`, `src/pages/admin/AdminDashboard.jsx`, `server/src/routes/auth.js` | `POST /api/auth/login`, `GET /api/auth/me` | JWT stored in `localStorage` (deferred migration in `SEC-004`); live login `NEEDS VERIFICATION`. |
| `CMS-003` | CMS CRUD & Cloudinary Pipeline | Full CRUD for Projects (incl. gallery, features, learnings), Certificates, Posts, Experience, Education, Skills, Architecture Layers (preserving `sortOrder`), Profile/CV (derived social handles); Multer + magic-byte check + Cloudinary upload/cleanup | `src/components/admin/*.jsx`, `server/src/routes/upload.js`, `server/src/utils/cloudinaryUpload.js` | Cloudinary, MongoDB | Immediate upload on drop can leave orphans if form is canceled; live Cloudinary `NEEDS VERIFICATION`. |
| `CMS-004` | Portfolio Hit Analytics | Session-deduplicated hit counters (`project:<slug>`, `post:<slug>`, `resume:pdf`) persisted in MongoDB; top viewed breakdown in `/admin` | `src/utils/analytics.js`, `server/src/routes/analytics.js`, `server/src/models/Analytics.js` | `POST /api/analytics/hit`, `GET /api/analytics/summary` | Public `GET /api/analytics/counts` has no pagination; resume downloads not deduplicated; live DB `NEEDS VERIFICATION`. |
| `SEC-001` | URL, ObjectId & Error Hardening | Server-side per-field URL validation, frontend `getSafeHref`, `validateObjectId` → `400`, production error masking, `CastError`/`11000`/`SyntaxError` handling, `PostVote` cascade delete, no default `ADMIN_PASSWORD` | `server/src/validators/schemas.js`, `server/src/middleware/*`, `src/utils/safeUrl.js`, `server/src/scripts/seed.js` | None | Complete in code; verify live API error responses. |
| `SEC-002` | Upload Magic Bytes & HMAC Hashing | Binary signature verification for JPEG/PNG/WebP/PDF + buffer zeroing; HMAC-SHA256 IP/voter hashing | `server/src/utils/fileSignature.js`, `server/src/utils/hash.js` | `IP_HASH_SECRET` env | `IP_HASH_SECRET` is not yet set in `server/.env` (logs warning and derives key from `JWT_SECRET`). |
| `SEC-003` | Headers, CORS & Rate Limiting | `helmet`, CORS `403`, `/api` limiter (`120/m`), Netlify `HSTS` & `CSP` (`public/_headers`) | `public/_headers`, `server/src/index.js` | Netlify hosting | Live Netlify CSP must be verified in browser console after deploy. |
| `A11Y-001` | Accessibility & Contrast | Skip link, `<main id>`, `useDialogFocus` trap/escape/restore, `role="tablist"`/`aria-pressed`, CMS labels, Contact `aria-live`, `:focus-visible`, reduced-motion rules, `#c83a06` CTA contrast (~5.17:1) | `src/index.css`, `src/hooks/useDialogFocus.js`, public & admin components | None | Automated axe-core & screen-reader audits not yet run (`NEEDS VERIFICATION`). |
| `PERF-001` | Asset, Motion & Bundle Optimization | `public/certificates/` `5.91 → 1.88 MB` (-68.2%), `dist/` `8.06 → 3.97 MB` (-50.7%), `AdminLogin` `125.92 → 5.43 kB` (-95.7%), non-blocking preloader, blur reveals removed, flattened nested motion wrappers, throttled cursor/scroll | `public/certificates/*`, `src/components/motion/*`, `vite.config.mjs` | None | Lighthouse / Core Web Vitals (`LCP`, `INP`, `CLS`) `NEEDS VERIFICATION`. |
| `SEO-001` | Client-Side SEO Baseline | `PageMeta`, canonicals, `robots.txt`, `sitemap.xml` (18 URLs), `Person`/`WebSite`/`CollectionPage`/`SoftwareApplication`/`SoftwareSourceCode`/`BlogPosting`/`BreadcrumbList` JSON-LD, `noindex` on `/admin*` and `404` | `index.html`, `src/components/layout/PageMeta.jsx`, `public/robots.txt`, `public/sitemap.xml` | None | CSR-only OG tags for sub-routes; `sitemap.xml` is static; JSON-LD duplicated in `index.html`. |

*(Existing GitHub Action `.github/workflows/snake.yml` generates a contribution snake SVG on the `output` branch strictly for `README.md`; it is **not** wired into the web app.)*

---

## 4. Planned & Proposed Advanced Features

### 4.1 GitHub Integration (`GITHUB-001` — `PLANNED`)
- **Goal:** Display verified, live engineering consistency without exposing credentials or hitting client-side rate limits (60 req/hr/IP unauthenticated).
- **Recommended Strategy (Choose 1):**
  - *Primary Recommendation:* **Scheduled GitHub Action** running daily (or on push) to emit a sanitized `public/github-snapshot.json` (zero backend cold-start latency, zero browser rate limits, works offline/static).
  - *Alternative:* Cached Express endpoint `GET /api/github/summary` (1–6 hr TTL in MongoDB/memory) with static JSON fallback.
- **Scope:** Curated/pinned repositories, descriptions, primary languages (byte-derived), stars/forks, recent public push/activity timestamps, contribution heatmap (lightweight custom SVG, zero heavy chart library), last-updated timestamp.
- **Strict Rules:** Never place any GitHub token in `VITE_*`; never fabricate stats; exclude forks/tutorial noise.

### 4.2 LinkedIn Integration (`LINKEDIN-001` — `PLANNED`)
- **Realistic Constraint:** LinkedIn does **not** grant unrestricted public API access to personal posts/reactions/comments. Scraping violates ToS, and member OAuth apps require partner review + 60-day token rotation.
- **Recommended Strategy:** **CMS-managed Curated Updates (`CMS-005`)** — add an `Update` Mongoose model (`title`, `excerpt`, `date`, `category`, `externalUrl`, `image`, `featured`, `published`, `sortOrder`), `/admin` Updates Manager, and a public feed linking directly to authentic LinkedIn posts + a clean profile card. Zero ToS risk, zero API breakage.

### 4.3 Advanced Project Case Studies (`PROJ-003`, `PROJ-004` — `PLANNED`)
- Populate multi-screen **galleries** for all 5 existing projects (especially `Inventory`, `E-Tech`, `ConnectMeet`, `HomeBuild Tracker`, `Make My Marriage`).
- Add **build-time / static SVG architecture diagrams** inside `/projects/:slug` (Client → State/RTK Query → JWT/RBAC Middleware → REST Controllers → MongoDB).
- Document API endpoints, database schema decisions, technical challenges, implementation trade-offs, and **verified** outcomes only (plus optional demo video embeds).
- **`PROJ-003` Flagship Demo:** Embed a lightweight client-side **interactive 4-role RBAC permission matrix simulator** (`Admin`, `Sales`, `Warehouse`, `Viewer`) on the `Inventory & Order Management System` case study showing allowed routes, `200`/`403` statuses, and UI capabilities.
- **`PROJ-004` Login-Gate Solution:** Add prominent read-only demo guidance / walkthrough preview notice on login-gated demos (`Inventory` & `HomeBuild Tracker`) so recruiters never bounce at `/login`.

### 4.4 Public Developer Activity Dashboard (`DASH-001` — `NOT STARTED`)
- Optional `/activity` hub uniting **only verifiable public sources**: GitHub snapshot (`GITHUB-001`), shipped projects (`PROJ-001`), curated LinkedIn milestones (`LINKEDIN-001`), Dev Log notes (`PORT-009`), and certifications (`PORT-005`).
- Private admin metrics (unread inbox, raw analytics hits, server health) **remain strictly inside `/admin`**.

### 4.5 Skills, Experience & Contact Enhancements (`SKILL-001`, `PORT-007` — `PLANNED`)
- Categorized Skills Matrix (Frontend, State & Data, Backend & APIs, Database, Security, Tools & Cloud) with **project-based evidence links** — **no fake percentage bars**.
- Optional role-tailored `/resume` view toggle (Frontend vs Full-Stack MERN).
- Backend transactional email fallback (e.g., Resend or Brevo API in `server/`) so contact notifications survive browser blockers/EmailJS quotas; inline per-field validation; optional Cloudflare Turnstile if spam bypasses the honeypot.

### 4.6 Quality, SEO, Testing & Operations (`SEO-002`, `TEST-001`, `PERF-002`, `PERF-003`, `SEC-004`, `OPS-001`)
- **Testing & CI (`TEST-001`):** Vitest + React Testing Library (frontend utils/hooks/components), Supertest (API auth, validation, ObjectId 400, CRUD), GitHub Actions CI running `lint`, `format`, `test`, and `vite build`.
- **SEO (`SEO-002`):** Build-time prerender or Netlify Edge Function injecting route-level OG/Twitter tags for `/projects/:slug` and `/blog/:slug`, dynamic `sitemap.xml` sourced from published DB/static slugs, ISO-8601 `BlogPosting` dates.
- **Dependency & Code Hygiene (`PERF-002`, `PERF-003`):** Remove unused root `react-hook-form`, `@hookform/resolvers`, `zod` (or unify client/server validation versions); format remaining 10 files; split monolithic `Home.jsx`, `CareerManager.jsx`, `ProjectsManager.jsx`; add WebP/AVIF asset pipeline.
- **Auth & Ops (`SEC-004`, `OPS-001`):** Evaluate Netlify `/api/*` proxy rewrite + `HttpOnly; Secure; SameSite` cookie migration; add `netlify.toml` / `render.yaml`; separate GitHub Profile README (`naresh043/naresh043`) from an Engineering `README.md` in this repo.

---

## 5. Technical Architecture

### 5.1 Current Application Architecture (`v5.1` — Implemented; Live Services `NEEDS VERIFICATION`)
```mermaid
flowchart TD
    Visitor["Public Visitor Browser"] --> Netlify["Netlify Static Hosting (Vite SPA + _headers/_redirects)"]
    Admin["Admin Browser (/admin)"] --> Netlify

    subgraph Frontend["Implemented: React 18 + Vite 5 + Tailwind v4"]
        Router["BrowserRouter + Lazy Routes + CommandPalette"]
        RQ["TanStack Query + Static Fallback (src/data/*.js)"]
        Auth["AuthContext (JWT in localStorage)"]
        Router --> RQ
        Router --> Auth
    end

    Netlify --> Frontend
    Frontend -->|"HTTPS POST (client-side)"| EmailJS["EmailJS (NEEDS VERIFICATION)"]
    Frontend -->|"HTTPS REST + Bearer JWT"| Express

    subgraph Backend["Implemented: server/ Express 4 + Mongoose 8"]
        Express["Helmet + CORS 403 + Rate Limiters + Zod v3 + ObjectId Checks"]
        Upload["Multer Memory + Magic-Byte Check"]
        Hash["HMAC-SHA256 IP/Voter Hashing"]
        Express --> Upload
        Express --> Hash
    end

    Express --> Mongo[("MongoDB Atlas — 10 Models (NEEDS VERIFICATION)")]
    Upload --> Cloud["Cloudinary CDN (NEEDS VERIFICATION)"]
```

### 5.2 Proposed Future Architecture (`v6.0` — Separates Implemented vs Proposed)
```mermaid
flowchart TD
    Visitor["Public Visitor Browser"] --> Edge["Proposed: Netlify Edge / Prerender OG Meta"]
    Edge --> SPA["Implemented: React 18 + Vite SPA"]

    GHAction["Proposed: Scheduled GitHub Action"] -->|"Writes public snapshot"| GHSnap["Proposed: github-snapshot.json"]
    GHSnap --> SPA
    GHAction -.->|"Uses secret GH token (CI only)"| GHApi["GitHub REST/GraphQL API"]

    SPA -->|"HTTPS /api/* (Proposed: Netlify Proxy)"| Express["Implemented: Express API (Render)"]
    Express --> Mongo[("MongoDB Atlas (incl. Proposed: Update Model)")]
    Express --> Cloud["Cloudinary CDN"]
    Express --> Mail["Proposed: Server Email Fallback (Resend/Brevo)"]
    SPA -.->|"Current (Primary/Backup)"| EmailJS["EmailJS"]

    CI["Proposed: GitHub Actions CI (Lint, Format, Vitest, Supertest, Build)"] -.-> SPA
    CI -.-> Express
```

### 5.3 Public Visitor Data Flow (Implemented)
```mermaid
sequenceDiagram
    participant U as Visitor Browser
    participant R as React SPA + TanStack Query
    participant S as Static Snapshot (src/data/*.js)
    participant A as Express API (GET /api/portfolio)
    participant M as MongoDB Atlas

    U->>R: Navigate to / or /projects/:slug
    R->>S: Load initialData immediately (zero blank screen)
    R-->>U: Instant editorial render
    R->>A: Background fetch (if VITE_API_URL set, 12s timeout)
    alt API Online & DB Connected
        A->>M: Parallel lean() queries (published content only)
        M-->>A: Portfolio documents + analytics counts
        A-->>R: 200 JSON snapshot
        R-->>U: Seamlessly hydrate latest CMS content
    else API Offline / Cold Start / Timeout
        A--xR: Error / Timeout
        R-->>U: Retain static fallback silently (no public error alarm)
    end
```

### 5.4 Admin CMS Workflow (Implemented)
```mermaid
sequenceDiagram
    participant A as Admin (/admin)
    participant E as Express API
    participant C as Cloudinary
    participant M as MongoDB Atlas

    A->>E: POST /api/auth/login (rate-limited, bcrypt)
    E->>M: Verify AdminUser
    E-->>A: Signed JWT token (stored in localStorage)
    A->>E: POST /api/upload?folder=projects (Bearer JWT + file)
    E->>E: Check Multer MIME + binary magic bytes
    E->>C: Stream upload (zero buffer in finally)
    C-->>E: secure_url + public_id
    E-->>A: 201 media metadata
    A->>E: POST/PUT /api/projects (Zod URL allowlist + ObjectId check)
    E->>M: Persist document + delete replaced Cloudinary assets
    E-->>A: 200/201 updated record
    A->>A: Invalidate TanStack Query caches
```

### 5.5 External Integration Data Flow (Current + Proposed)
```mermaid
flowchart LR
    subgraph Current["Implemented / External"]
        Contact["Contact Form"] -->|"Dual submit"| EmailJS["EmailJS (client)"]
        Contact -->|"POST /api/contact"| API["Express + MongoDB Inbox"]
        Snake["GH Action: snake.yml"] -->|"Daily SVG"| OutputBranch["output branch (README only)"]
    end

    subgraph Proposed["Proposed (NOT YET IMPLEMENTED)"]
        GH["GitHub API (read:user)"] -->|"Server / GH Action ONLY"| Cache["Cached Snapshot / TTL Endpoint"]
        Cache --> UI_GH["Portfolio GitHub Section"]
        Owner["Admin CMS (Update Model)"] -->|"Manual curation (No scraping)"| UI_LI["Featured LinkedIn Updates + External Links"]
        API -->|"Fallback alert"| ServerMail["Transactional Email Provider"]
    end
```

---

## 6. Functional & Non-Functional Requirements

### 6.1 Functional Requirements Registry
| ID | Requirement Summary | User Story | Priority | Status | Acceptance Criteria |
| :--- | :--- | :--- | :---: | :---: | :--- |
| `PORT-001` | Consistent editorial shell, nav, skip link, reduced motion | As a visitor, I want fast, cohesive navigation on any device | P0 | `COMPLETED` | `--nav-height: 60px` matches across sticky elements; skip link focuses `#main-content`; zero console errors |
| `PORT-002` | Scroll-driven Homepage with featured-project fallback | As a recruiter, I want value proposition, stack, and top projects immediately | P0 | `COMPLETED` | Hero renders above fold without preloader blocking; empty `featured` falls back to 3 published projects |
| `PORT-003` | About & Internship/Education timeline | As a recruiter, I want verified experience and academic history | P1 | `COMPLETED` | Renders AlterSquare stack tags and `7.95 CGPA` accurately from DB or fallback |
| `PORT-004` | Architecture blueprint & skill traceability | As a tech lead, I want to trace technologies to shipped apps | P1 | `COMPLETED` | 4 layers and clickable orbs display linked projects and empty-state copy cleanly |
| `PORT-005` | Searchable Certificates Gallery & lightbox | As a recruiter, I want to verify credentials easily | P1 | `COMPLETED` | Tabs/search filter accurately; lightbox traps focus, supports arrows/Esc, uses `getSafeHref` |
| `PORT-006` | Printable Resume & PDF viewer | As a recruiter, I want to view or download a PDF resume effortlessly | P0 | `COMPLETED` | Download/Open/Print work; mobile shows direct fallback buttons; hits tracked when API active |
| `PORT-007` | Contact delivery + Inbox + accessible feedback | As a hiring manager, I want reliable ways to contact Naresh | P0 | `PARTIALLY COMPLETED` | Validations, honeypot, rate limit, `aria-live`, DB Inbox implemented; live delivery verified + optional backend mail fallback |
| `PORT-008` | Command Palette (`⌘K`) | As a power user, I want instant keyboard navigation | P1 | `COMPLETED` | Opens via `⌘K`/`Ctrl+K`, filters routes/projects/posts, executes safe copy/download/external actions |
| `PORT-009` | Dev Log articles, code copy & deduplicated votes | As a developer, I want shareable technical notes | P1 | `COMPLETED` | `/blog/:slug` renders fenced code copy, vote hook rolls back on failure, 409 handled, ISO dates pending |
| `PROJ-001` | Filterable Projects Archive (Grid/Spotlight/Quick View) | As a recruiter, I want to scan and filter shipped projects | P0 | `COMPLETED` | Dynamic categories, search, Grid/Spotlight, `?project=<slug>` modal focus trap & `getSafeHref` |
| `PROJ-002` | Full Case Studies & Lightbox Galleries | As a tech lead, I want architecture, challenge, solution, and screenshots | P1 | `PARTIALLY COMPLETED` | Route + schema + lightbox complete; at least 2–3 screenshots uploaded per flagship project |
| `PROJ-003` | Static SVG architecture diagrams & 4-role RBAC demo | As a tech lead, I want interactive proof of RBAC design | P1 | `PLANNED` | Diagrams render with zero heavy runtime lib; RBAC simulator toggles all 4 roles accurately on mobile/desktop |
| `PROJ-004` | Read-only demo guidance for login-gated apps | As a recruiter, I want to inspect gated apps without hitting a dead end | P1 | `PLANNED` | `Inventory` & `HomeBuild Tracker` display clear demo access notes or walkthrough media |
| `CMS-001` | Aggregated MERN API & static fallback | As a visitor, I never want blank/broken screens if API sleeps | P0 | `PARTIALLY COMPLETED` | Fallback renders instantly; live MongoDB/Render health check passes `dbConnected: true` |
| `CMS-002` | Protected Admin authentication & dashboard | As owner, I want secure zero-redeploy content management | P0 | `PARTIALLY COMPLETED` | Unauthenticated `/admin` redirects; JWT verified server-side; live login verified |
| `CMS-003` | Full CMS CRUD + Cloudinary uploads | As owner, I want to edit every portfolio section & upload media | P0 | `PARTIALLY COMPLETED` | `sortOrder` preserved on edit; `architectureFlow` fetched; live upload/delete verified |
| `CMS-004` | Lightweight engagement hit counters | As owner, I want basic view/download counts inside `/admin` | P2 | `PARTIALLY COMPLETED` | Retries after transient failure; live MongoDB counts verified |
| `CMS-005` | Curated LinkedIn Updates CMS Module | As owner, I want to publish milestones/LinkedIn links from `/admin` | P2 | `PARTIALLY COMPLETED` | Full backend/Admin CRUD, Cloudinary uploads, reorder, publish/feature toggles, Zod domain validation implemented; live MongoDB/Cloudinary verification pending |
| `GITHUB-001` | Cached GitHub profile, repos, languages, activity & GraphQL calendar | As a tech lead, I want verified coding activity & curated repos | P1 | `PARTIALLY COMPLETED` | Express service, TTL cache, pagination, featured overlay, rate-limit handling & UI implemented; GraphQL contribution graph blocked on backend `GITHUB_TOKEN`; live API QA pending |
| `LINKEDIN-001` | CMS-curated featured LinkedIn updates | As a recruiter, I want recent professional milestones & post links | P2 | `PARTIALLY COMPLETED` | Uses `LinkedInUpdate` + `CMS-005`, zero scraping, zero fake engagement stats, safe LinkedIn URL allowlist; live DB & content seeding pending |
| `DASH-001` | Public Developer Activity Dashboard (`/activity`) | As a recruiter, I want one concise verified overview | P3 | `PARTIALLY COMPLETED` | `/activity` route, SEO metadata, sitemap, navbar/footer/palette links, offline notices & PWA SW allowlist implemented; live runtime & visual browser QA pending |
| `SKILL-001` | Categorized Skills Matrix (no fake %) | As a recruiter, I want skills grouped by engineering layer | P2 | `PLANNED` | Grouped categories linked to project slugs; zero arbitrary percentage bars |
| `SEC-001` | URL validation, ObjectId 400s, error masking | Protect against XSS, injection, and info leaks | P0 | `COMPLETED` | Verified by Node unit assertions; invalid URLs/IDs rejected with `400`, prod 500s masked |
| `SEC-002` | Magic-byte upload check & HMAC IP/voter hashing | Prevent MIME spoofing & rainbow-table IP reversal | P0 | `PARTIALLY COMPLETED` | Verified in code/tests; requires `IP_HASH_SECRET` configured in `server/.env` & Render |
| `SEC-003` | CSP, HSTS, CORS 403 & rate limiting | Defense-in-depth at edge and API | P0 | `PARTIALLY COMPLETED` | Headers/middleware configured; post-deploy CSP console check returns 0 violations |
| `SEC-004` | `HttpOnly` cookie auth & `zod` alignment | Eliminate `localStorage` JWT exposure & schema skew | P2 | `PLANNED` | Evaluated behind `/api/*` proxy; login/refresh/logout pass in HTTPS |
| `A11Y-001` | WCAG AA contrast, focus trap, ARIA & labels | Full keyboard and screen-reader usability | P0 | `PARTIALLY COMPLETED` | Implemented in code; axe-core critical/serious issues = 0 on live scan |
| `PERF-001` | Asset compression, preloader & motion polish | Fast FCP/LCP and smooth mobile scrolling | P0 | `COMPLETED` | `dist/` `3.97 MB`, certs `1.88 MB`, `AdminLogin` `5.43 kB`; Lighthouse Perf >= 90 verified live |
| `PERF-002` | Remove unused RHF/Zod root deps & format 10 files | Zero dead deps & green `npm run format` | P2 | `NOT STARTED` | `npm run format` exits `0`; `npm run build` & `lint` stay green |
| `PERF-003` | WebP/AVIF pipeline & modular splits | Maintainability & further image savings | P2 | `PLANNED` | Split >700-line files; preserve URL compatibility or migrate DB refs atomically |
| `SEO-001` | Client metadata, JSON-LD, robots & sitemap | Search engine discoverability | P1 | `PARTIALLY COMPLETED` | Verified routes have unique titles/descriptions; ISO-8601 dates pending |
| `SEO-002` | Route-level OG prerendering & dynamic sitemap | Rich social previews on LinkedIn/X/WhatsApp | P1 | `PLANNED` | Non-JS scraper sees route-specific `og:title`, `og:description`, `og:image` |
| `TEST-001` | Automated tests & GitHub Actions CI | Prevent regressions before deploy | P1 | `NOT STARTED` | Vitest + Supertest + CI green on PR/push (`lint`, `format`, `test`, `build`) |
| `OPS-001` | Engineering `README.md` & deployment IaC | Reproducible onboarding & deploys | P2 | `PLANNED` | Clear setup/env/API docs + `netlify.toml` / `render.yaml` |

### 6.2 Non-Functional Requirements
- **Security:** Enforce OWASP basics; zero secrets in `VITE_*` or Git; magic-byte upload checks; HMAC hashing with dedicated `IP_HASH_SECRET`; CSP/HSTS enforced over HTTPS; least-privilege external API tokens.
- **Performance:** Initial route JS gzip < 250 kB (currently entry `20.96 kB`, React vendor `53.70 kB`, motion `45.17 kB`); Lighthouse target Performance >= 90, Accessibility >= 95, Best Practices >= 95, SEO >= 95 (`NEEDS VERIFICATION`); GPU-composited animations only; no blocking splash screens.
- **Accessibility:** WCAG 2.1 AA contrast (`>= 4.5:1` normal text), full keyboard operability, focus trapping/restoration in dialogs, explicit form labels, `aria-live` feedback, `prefers-reduced-motion` honored everywhere.
- **SEO & Social:** Unique canonical URL, description, JSON-LD, and route-specific OG/Twitter previews on every indexable route; `noindex` on `/admin*` and `404`; auto-updated sitemap.
- **Responsiveness:** Verified layout across `375px` mobile, `768px` tablet, `1280px+` desktop, `100dvh` hero framing, no horizontal overflow.
- **Privacy:** Hash IPs with HMAC (never store/log raw IPs); keep `ADMIN_EMAIL` / credentials private; decide whether phone number remains in crawlable `index.html` JSON-LD.
- **Reliability & Fallbacks:** Static snapshot guarantees readable public site during backend cold starts/outages; graceful empty/error/retry states on every async action.
- **Testing & Deployment:** Deterministic CI (`lint`, `format`, `test`, `build`); untracked `.env` files; clean separation of Netlify static deploy and Render Node API.

---

## 7. Open Product Decisions

1. **GitHub Integration Mode (`GITHUB-001`):** Scheduled daily GitHub Action snapshot (recommended) vs cached Express endpoint — and list of repositories to pin/exclude.
2. **Public Phone Number Privacy:** Keep phone number in `index.html` JSON-LD & Contact page, or expose WhatsApp button only?
3. **Demo Access for Login-Gated Projects (`PROJ-004`):** Provide read-only guest accounts, GIF/video walkthroughs, or extra dashboard screenshots for `Inventory & Order Management System` and `HomeBuild Tracker`?
4. **Root Form Libraries (`PERF-002`):** Remove unused `react-hook-form`, `@hookform/resolvers`, `zod` from root `package.json`, or adopt them across CMS CRUD managers?
5. **Light Theme Preference:** Keep strictly dark-only editorial brand (recommended) or schedule an optional "Warm Paper" theme post-`v6.0`?
6. **Backend Hosting & `HttpOnly` Cookies (`SEC-004`):** Confirm Render + Netlify setup before planning `/api/*` proxy rewrites and cookie migration.

---

## 8. PHASE 7 — DEVELOPER ACTIVITY & SOCIAL INTEGRATION

> Full architecture, sequence diagrams, caching tables, database schemas, and endpoint contracts are documented in [developer-activity-architecture.md](./developer-activity-architecture.md).

### 8.1 Product Objective
Provide visitors with a transparent, accurate, and engaging view of Naresh S.'s public GitHub engineering activity (`https://github.com/naresh043`) and portfolio-curated LinkedIn professional updates (`https://www.linkedin.com/in/nareshsanjeev`), managed through the existing `/admin` CMS without rebuilding NARESH.DEV or regressing existing routes and PWA behavior.

### 8.2 Functional Requirements
- **GitHub Profile Integration (`GITHUB-001`):** Public profile avatar, name, `@username`, bio, location, followers, following, public repository count, safe GitHub profile link, and `fetchedAt` timestamp.
- **GitHub Repository Showcase:** Paginated owner repositories via official GitHub REST API, search (name/description/topic), language filter, sort (`updated`, `stars`, `forks`, `name`), `Featured Only` & `Hide Forks` toggles, `Clear Filters`, archived/fork/visibility badges, safe GitHub Source link, and Live Demo link strictly when a valid `http(s)` homepage exists.
- **Featured Repository Management:** Admin CMS tab (`GitHub`) storing only stable repository references (`owner`, `repoName`, `repoKey`, `githubRepoId`) and portfolio overrides (`isFeatured`, `isVisible`, `displayOrder`, `customLabel`, `customDescription`). Detects renamed repos via `githubRepoId` and flags deleted/private/unavailable references for Admin removal.
- **GitHub Contribution Graph:** Official GitHub GraphQL API (`contributionsCollection.contributionCalendar`) with range selector (`last12m`, `currentYear`, `previousYear`), total contributions, current streak, longest streak, active days, accessible intensity legend (color + numeric level), exact-date hover/focus readout, and horizontal mobile scroll. Reports honest `available: false` when backend `GITHUB_TOKEN` is unset.
- **Recent GitHub Activity Feed:** Public events timeline (`PushEvent`, `CreateEvent`, `DeleteEvent`, `PullRequestEvent`, `PullRequestReviewEvent`, `IssuesEvent`, `IssueCommentEvent`, `ReleaseEvent`, `WatchEvent`, `ForkEvent`, `PublicEvent`) with icons, badges, relative + absolute `<time>`, `useInfiniteQuery` Load More pagination, Refresh button, and retention disclaimer.
- **Unified Developer Dashboard & Language Distribution:** Summary stats bar plus explicitly separated language metrics: sampled code bytes (`byteDistribution`) vs primary language repository count (`repoCountDistribution`).
- **LinkedIn Professional Updates (`LINKEDIN-001`, `CMS-005`):** LinkedIn identity card, category filter (`Professional Achievement`, `Project Launch`, `Technical Learning`, `Development Update`, `Career Update`, `Community Contribution`), safe plain-text post cards, optional Cloudinary image, publication date, featured badge, explicit `Portfolio-Curated Updates` labeling, zero fake likes/comments/shares.
- **LinkedIn Admin CMS:** Full CRUD (`POST`, `GET`, `PATCH`, `PUT /reorder`, `DELETE`), publish/unpublish toggle, feature/unfeature toggle, Move Up/Down reorder, existing `MediaDropzone` (`folder="linkedin"`) Cloudinary upload, delete confirmation, and toast notifications.
- **Unified Developer Activity Page (`DASH-001`):** Public `/activity` route linked from `Navbar`, `Footer`, `CommandPalette`, and `public/sitemap.xml`, with independent loading/error/empty/offline states per section.

### 8.3 Non-Functional Requirements
- **Security:** Backend-only `GITHUB_TOKEN` (never `VITE_*`); `verifyAdmin` + `Cache-Control: no-store` on all `/api/admin/*` endpoints; Zod v3 allowlist validation (`linkedin.com` / `*.linkedin.com` / `lnkd.in` for LinkedIn posts; `http:`/`https:` only for external links); React auto-escaped plain text (zero `dangerouslySetInnerHTML`); binary magic-byte checks on Cloudinary uploads.
- **Performance & Caching:** `memoryCache.js` (80-entry cap, single-flight deduplication, stale-while-error fallback): Profile/Repos 20m, Language Bytes 60m, Contributions 45m, Activity 10m; TanStack Query v5 `staleTime` aligned; lazy-loaded `/activity` route chunk (`57.05 kB` raw / `12.78 kB` gzip).
- **Rate-Limit Handling & Reliability:** `8000ms` request timeout, `X-RateLimit-*` tracking, normalized `429` errors, `Promise.allSettled` partial resilience in `/api/github/summary`, public `/api/github/*` graceful degradation when MongoDB is disconnected.
- **Accessibility:** Semantic HTML, WCAG 2.2 AA contrast (`#c83a06` buttons), visible focus states, numeric + color contribution legend, `<time>` tooltips, `aria-live` detail readout, `aria-pressed` / `role="tablist"` controls, reduced motion honored.
- **Responsive & PWA Compatibility:** Mobile-first grids, horizontal calendar scroll wrapper, zero page overflow, `OfflineBanner` invalidates developer activity queries, `src/sw.js` caches only allowlisted public GET endpoints (`naresh-public-activity-v1`, 1h max) and strictly excludes `/api/admin/*` and `Authorization` requests.
- **SEO:** Unique title, meta description, canonical URL (`https://nareshsanjeev.netlify.app/activity`), OG/Twitter tags via `PageMeta`, `CollectionPage` + `BreadcrumbList` JSON-LD, sitemap entry added, `/admin*` remains `noindex`.

### 8.4 Data Sources & Limitations
- **GitHub REST API:** Unauthenticated quota is `60 req/hr/IP` shared across the backend host IP; `GITHUB_TOKEN` increases quota to `5,000 req/hr`.
- **GitHub Contribution Graph:** Unauthenticated REST API does not expose the complete contribution calendar. Official GraphQL requires a server-side `GITHUB_TOKEN` (minimum read-only scopes). No unofficial scraping or event-count fabrication is used.
- **GitHub Public Events API:** Retains recent public events only (~90 days / max 300 events) and is cached periodically (not real-time to the second).
- **LinkedIn API:** No unrestricted public personal-posts read API is available, and scraping violates LinkedIn's Terms of Service. All LinkedIn updates are Admin-managed and honestly labeled as portfolio-curated.
- **Offline:** Cached public snapshots may appear offline with an explicit offline banner stating live updates require connectivity.

### 8.5 Acceptance Criteria & Feature Status
| Feature | Status | Notes |
| :--- | :---: | :--- |
| GitHub profile integration | `PARTIALLY COMPLETED` | Code + mocked HTTP tests pass; live API QA against running server pending |
| Repository showcase & filters | `PARTIALLY COMPLETED` | Code + pagination + URL sanitization tested; live API & browser QA pending |
| Featured repository management | `PARTIALLY COMPLETED` | Models, routes, rename/unavailable handling & Admin UI done; live MongoDB QA pending |
| Contribution graph (GraphQL) | `PARTIALLY COMPLETED` | Verified live locally via `GITHUB_TOKEN` (`379` contributions, `available: true`); production Render `GITHUB_TOKEN` still needs verification |
| Recent GitHub activity feed | `PARTIALLY COMPLETED` | Normalization, infinite pagination, refresh & retention notes done; live API QA pending |
| Unified dashboard & language stats | `PARTIALLY COMPLETED` | Byte vs repo-count separation enforced; live API & visual QA pending |
| LinkedIn curated updates & CMS | `PARTIALLY COMPLETED` | Full CRUD, reorder, Cloudinary upload, URL allowlist done; live DB/Cloudinary QA & initial posts pending |
| `/activity` page, SEO & nav | `PARTIALLY COMPLETED` | Build, lint, sitemap & preview 200 checks pass; live browser/a11y/mobile QA pending |
| PWA & offline compatibility | `PARTIALLY COMPLETED` | SW build & allowlist/exclusion checks verified; live offline browser simulation pending |

### 8.6 Phase 7.1 Corrective Refinement (GitHub Display Controls & LinkedIn Root Cause)
- **Repository Display Expansion (`RepositoryShowcase.jsx`):** Backend `GET /api/github/repositories` already follows GitHub `Link: rel="next"` pagination and returns all visible repos (`125` live for `naresh043`, `0` featured). Added client-side progressive reveal with an initial limit of **`6` repositories**, **`Show More Repositories`** (`+6` per click), **`Show Less`** (collapses to `6` with reduced-motion-safe scroll back to section heading), and live `Showing X of Y repositories` counter. Search, language filter, sort, `Featured Only`, `Hide Forks`, and `Clear Filters` synchronously reset visible count to `6` without clearing selections on `Show Less` and without issuing duplicate API requests.
- **LinkedIn Root Cause & Corrective Action:** End-to-end diagnosis confirmed `linkedinupdates` exists in MongoDB Atlas with **`0` documents** (0 published, 0 drafts); live `GET /api/linkedin/updates` returns `200` with `{ source: "admin-curated", updates: [] }`, valid CORS headers, and working public/admin separation. Minor freshness defect fixed: changed `server/src/routes/linkedin.js` `Cache-Control` from `public, max-age=60` to `no-cache` so Admin publish/unpublish/edit/delete changes reflect immediately. Refined `LinkedInUpdatesSection.jsx` empty (`"No professional updates published yet."`) and error (`"LinkedIn updates are temporarily unavailable."`) copy. No fake posts or DB mutations were introduced.
- **Updated Acceptance Criteria:**
  - Initially ≤ `6` matching repositories render; `Show More Repositories` reveals `+6`; `Show Less` collapses back to `6`; filtering/sorting resets visible count to `6`; zero duplicate repository IDs.
  - `GET /api/linkedin/updates` emits `Cache-Control: no-cache`, omits `imagePublicId`, returns only `isPublished: true`, distinguishes empty (`200`, `updates: []`) from failure (`500`), and refreshes immediately after Admin CRUD.

### 8.7 Dependencies
- **Zero new npm dependencies** added to either root `package.json` or `server/package.json`. Reused existing `@tanstack/react-query`, `axios`, `lucide-react`, `sonner`, `zod`, `mongoose`, `express-rate-limit`, `react-dropzone`, `vite-plugin-pwa`, and Node.js v22 built-in `fetch` / `node:test`.

---

## 9. Change History

| Version | Date | Author | Summary |
| :--- | :--- | :--- | :--- |
| `5.3` (`PRD5`) | Dec 24, 2026 | Principal Architect / 3D Engineer | **Phase 8 — Hybrid 3D Portfolio Transformation (`3Dwork`):** Added React 18-compatible `three@0.170.0`, `@react-three/fiber@8.17.10`, `@react-three/drei@9.122.0` (removed unused `react-hook-form`, `@hookform/resolvers`, `zod`); modularized `Home.jsx` into 7 `src/components/home/*` chapters layered over 1 lazy persistent `<PortfolioCanvas>` (`00`–`06`), added lazy `/skills` `ArchitectureScene`, WebP image pipeline (`-84.5%`), `ZoneGroup` culling, `SceneCapabilities` fallbacks, and [3d-architecture.md](./3d-architecture.md). Zero backend/DB changes. |
| `5.2` (`PRD5`) | Dec 21, 2026 | Engineering Team | **Phase 7.1 corrective pass:** Added `RepositoryShowcase` `Show More Repositories` / `Show Less` (`6` initial, `+6` step, synchronous filter reset); verified `linkedinupdates` DB collection has `0` records (root cause of missing updates); fixed `GET /api/linkedin/updates` `Cache-Control: no-cache` and empty/error copy; recorded live local `GITHUB_TOKEN` GraphQL verification (`379` contributions). |
| `5.1` (`PRD5`) | Dec 20, 2026 | Engineering Team | Added **Phase 7 — Developer Activity & Social Integration** specifications (`GITHUB-001`, `LINKEDIN-001`, `CMS-005`, `DASH-001`), honest status/blocker tracking (`GITHUB_TOKEN`), data-source limitations, security/PWA rules, and linked [developer-activity-architecture.md](./developer-activity-architecture.md). |
| `5.0` (`PRD5`) | Dec 20, 2026 | Senior PM / MERN Architect | Consolidated `PRD.md`, `PRD2.md`, `PRD3.md`, `PRD4.md`, legacy `project status.md`, and repository baseline `8049db3` (Phase 2 Stabilization). Added stable Feature IDs, Mermaid diagrams, realistic GitHub/LinkedIn specs, conflict reconciliation, and companion [project-status.md](./project-status.md). |
