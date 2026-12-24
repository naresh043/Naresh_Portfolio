# Project Status — `NARESH.DEV` (`Naresh_Portfolio`)

**Document Version:** 1.4 (Synchronized with [PRD5.md](./PRD5.md) v5.3 — Phase 8 Hybrid 3D Transformation)  
**Last Updated:** December 24, 2026  
**Repository Baseline:** Branch `3Dwork` @ `7618432` + uncommitted Phase 8 3D transformation  
**Working Tree:** Modified (Phase 8 hybrid 3D scene architecture, WebP optimization, modular Home, docs; no commits or pushes made)  
**Preserved Historical Docs:** [PRD.md](./PRD.md) | [PRD2.md](./PRD2.md) | [PRD3.md](./PRD3.md) | [PRD4.md](./PRD4.md) | [project status.md](./project%20status.md) | [moreProjects.md](./moreProjects.md)  
**Technical Docs:** [developer-activity-architecture.md](./developer-activity-architecture.md) | [3d-architecture.md](./3d-architecture.md)

**Allowed Status Values:** `COMPLETED` | `PARTIALLY COMPLETED` | `IN PROGRESS` | `PLANNED` | `NOT STARTED` | `BLOCKED` | `NEEDS VERIFICATION`

---

## A. Current Project Overview

`NARESH.DEV` is a **full-stack MERN developer portfolio with a custom protected Admin CMS** (`server/` Express 4 + Mongoose 8 + MongoDB Atlas + Cloudinary + JWT) paired with a React 18 + Vite 5 + Tailwind CSS v4 frontend that uses a **static snapshot fallback** (`src/data/*.js`) so public visitors never encounter empty/broken pages if the backend sleeps or is unconfigured.

Today, all core portfolio pages, case studies, Dev Log, Contact Inbox, Admin CMS CRUD, security hardening, accessibility foundations, and asset optimizations are **implemented in source code** and built cleanly (`dist/` = `3.98 MB`). **Live external integrations** (MongoDB Atlas, Cloudinary, EmailJS, Render API, Netlify CSP headers, and Lighthouse/screen-reader audits) remain **`NEEDS VERIFICATION`**.

---

## B. Current Development Phase

- **Just Completed (Uncommitted):** **Phase 7 — Developer Activity & Social Integration** on top of `c82d7f6` (`v5.1.1` + committed PWA `ff3e127`) — added backend GitHub REST/GraphQL service + TTL cache + featured-repo overlay, Admin-curated LinkedIn updates model & CRUD API, `/activity` unified public page, Admin CMS `GitHub` & `LinkedIn` tabs, PWA SW allowlist caching, SEO metadata/sitemap, `node:test` verification suite, and technical architecture docs.
- **Current Stage:** Ready for **Live Runtime & Visual QA** (MongoDB Atlas, Cloudinary, live GitHub REST, optional `GITHUB_TOKEN` configuration for GraphQL contribution calendar, and responsive/browser inspection) before commit or deployment.

---

## C. Feature Status Table (Synced to `PRD5.md` IDs)

| Feature ID | Feature | Status | Evidence / Files | Remaining Work | Priority |
| :--- | :--- | :---: | :--- | :--- | :---: |
| `PORT-001` | Editorial Design System & Responsive Shell | `COMPLETED` | `src/index.css`, `src/App.jsx`, `Navbar.jsx`, `Footer.jsx`, `BootPreloader.jsx`, `CustomCursor.jsx`, `ScrollProgressBar.jsx` | Optional rename of `CurvedLoop.jsx` | P0 |
| `PORT-002` | Homepage & 4-Act Scroll-Driven Narrative | `COMPLETED` | `src/pages/Home.jsx` (Bengaluru location, empty-`featured` fallback, decoupled `tagline` suffix, reduced-motion hero portrait, tightened `210vh/260vh` stack scroll) | Optionally split monolithic file | P0 |
| `PORT-003` | About, Experience & Education Timeline | `COMPLETED` | `src/pages/About.jsx`, `src/data/experience.js` (AlterSquare 5-mo + `7.95 CGPA`, empty state, optional separator guards) | Optional inline AlterSquare certificate link | P1 |
| `PORT-004` | System Architecture & Skill Traceability Orbs | `COMPLETED` | `src/pages/Skills.jsx`, `src/data/skills.js` (`/skills` & `/architecture`, category filter pills, reduced-motion orbs, empty states) | Project-evidence matrix covered by `SKILL-001` | P1 |
| `PORT-005` | Certificates Gallery & Lightbox | `COMPLETED` | `src/pages/Certificates.jsx`, `public/certificates/*` (`1.88 MB`, `getSafeHref`, `useDialogFocus`, empty state + `Reset Filters`, card & lightbox `onError` fallbacks) | Optional WebP conversion (`PERF-003`) | P1 |
| `PORT-006` | Resume / CV Snapshot & PDF Viewer | `COMPLETED` | `src/pages/Resume.jsx`, `public/nareshresume.pdf` (print styles, mobile fallback, always-visible direct PDF link, optional separator guards) | Optional role-tailored toggle | P0 |
| `PORT-007` | Contact Form, EmailJS & MongoDB Inbox | `PARTIALLY COMPLETED` | `src/pages/Contact.jsx`, `InboxManager.jsx`, `server/src/routes/contact.js`, `schemas.js` (inline field validation, `noValidate`, `submittingRef`, `aria-live`, honeypot, HMAC IP, `emailSent: false`, email/phone `.refine()`) | Verify live EmailJS + DB delivery; add backend email fallback | P0 |
| `PORT-008` | Command Palette (`⌘K`) & Navigation | `COMPLETED` | `src/components/layout/CommandPalette.jsx`, `Navbar.jsx` (mobile drawer focus trap) | Optional tech-filter quick action | P1 |
| `PORT-009` | Dev Log (`/blog`, `/blog/:slug`), Code Blocks & Voting | `COMPLETED` | `src/pages/Blog.jsx`, `BlogPost.jsx`, `DevLogContent.jsx`, `usePostVote.js`, `server/src/routes/posts.js` (keyword search, empty state, `copyToClipboard`, ISO-8601 `datePublished` guard, `409` `"Recorded"` state) | Verify live DB voting (`NEEDS VERIFICATION`) | P1 |
| `PROJ-001` | Filterable Projects Showcase | `COMPLETED` | `src/pages/Projects.jsx`, `src/data/projects.js` (5 apps w/ URLs, URL-synced `category`/`q`/`view`, Grid/Spotlight, Quick View, `onError` placeholder fallback, stale comment removed) | None in existing scope | P0 |
| `PROJ-002` | Dedicated Case Studies & Galleries | `PARTIALLY COMPLETED` | `src/pages/ProjectCaseStudy.jsx`, `server/src/models/Project.js` (conditional Problem/Solution, cover/thumb/lightbox `onError` fallbacks, JSON-LD, hit counter) | Populate `gallery[]` screenshots on the 5 seeded projects | P1 |
| `PROJ-003` | Architecture Diagrams & 4-Role RBAC Demo | `PLANNED` | Specified in `PRD5.md` §4.3 | Add static SVG diagrams + interactive 4-role RBAC simulator | P1 |
| `PROJ-004` | Demo Guidance for Login-Gated Apps | `PLANNED` | Specified in `PRD5.md` §4.3 | Add read-only demo instructions / walkthrough for `Inventory` & `HomeBuild Tracker` | P1 |
| `CMS-001` | Express API & Static Fallback Layer | `PARTIALLY COMPLETED` | `server/src/index.js`, `src/hooks/usePortfolioData.js`, `src/services/api.js` (DB `503` guard, `8s` snapshot timeout, public `publicId` stripping, read indexes) | Verify live Render API + MongoDB Atlas connectivity (`NEEDS VERIFICATION`) | P0 |
| `CMS-002` | Admin Auth (JWT) & Protected `/admin` Portal | `PARTIALLY COMPLETED` | `AuthContext.jsx`, `AdminLogin.jsx` (`5.43 kB`), `AdminDashboard.jsx`, `server/src/routes/auth.js` (`AUTH_EXPIRED_EVENT` `401` sync, `tablist` semantics, KPI retry/loading) | Verify live login/session flow; `HttpOnly` cookie deferred to `SEC-004` | P0 |
| `CMS-003` | Admin CMS CRUD Parity & Cloudinary Pipeline | `PARTIALLY COMPLETED` | `src/components/admin/*.jsx`, `server/src/routes/upload.js`, `cloudinaryUpload.js` (`ProfileManager` error guard, `CareerManager` delete confirms + empty states, `sortOrder` inputs, `Draft` badges, `MediaDropzone` 10 MB + `brokenUrl`, `InboxManager` `busyId`) | Verify live Cloudinary upload/delete; handle orphan uploads on cancel | P0 |
| `CMS-004` | Portfolio Hit Analytics Counters | `PARTIALLY COMPLETED` | `src/utils/analytics.js`, `server/src/routes/analytics.js`, `Analytics.js` (`60/m` limiter, `.select("metricKey count -_id").sort({ count: -1 }).limit(200)`) | Verify live MongoDB persistence; consider resume dedup | P2 |
| `CMS-005` | Curated LinkedIn Updates CMS Module | `PARTIALLY COMPLETED` | `LinkedInUpdate.js`, `linkedinService.js`, `adminDeveloper.js`, `LinkedInManager.jsx`, `upload.js` (`linkedin` folder) | Verify live MongoDB CRUD & Cloudinary upload | P2 |
| `GITHUB-001` | Cached GitHub Profile, Repos, Languages, Activity & GraphQL Calendar | `PARTIALLY COMPLETED` | `GitHub.js`, `memoryCache.js`, `githubService.js`, `routes/github.js`, `src/components/activity/*`, `GitHubManager.jsx` | Configure server `GITHUB_TOKEN` for GraphQL graph; run live API QA | P1 |
| `LINKEDIN-001` | CMS-Managed Featured LinkedIn Updates | `PARTIALLY COMPLETED` | `routes/linkedin.js`, `LinkedInUpdatesSection.jsx`, `validators/schemas.js` (LinkedIn domain allowlist, no scraping) | Seed curated posts via `/admin`; verify live rendering | P2 |
| `DASH-001` | Public Developer Activity Dashboard (`/activity`) | `PARTIALLY COMPLETED` | `src/pages/Activity.jsx`, `Navbar.jsx`, `Footer.jsx`, `CommandPalette.jsx`, `public/sitemap.xml`, `src/sw.js` | Live browser, mobile responsive, offline & axe-core QA | P3 |
| `SKILL-001` | Categorized Skills Matrix (No Fake %) | `PLANNED` | `Skills.jsx` renders ungrouped orbs today | Add layer grouping + project-evidence links | P2 |
| `SEC-001` | URL, ObjectId & Error Hardening | `COMPLETED` | `schemas.js`, `validateObjectId.js`, `errorHandler.js`, `safeUrl.js`, `seed.js`, `posts.js` cascade | Runtime spot-check against live API | P0 |
| `SEC-002` | Magic-Byte Uploads & HMAC IP/Voter Hashing | `PARTIALLY COMPLETED` | `fileSignature.js`, `upload.js`, `hash.js`, `server/.env.example` | Set dedicated `IP_HASH_SECRET` in `server/.env` & Render | P0 |
| `SEC-003` | Security Headers (CSP/HSTS), CORS 403 & Limits | `PARTIALLY COMPLETED` | `public/_headers`, `server/src/index.js` | Verify zero CSP violations on deployed Netlify site | P0 |
| `SEC-004` | `HttpOnly` Cookie Auth & `zod` Alignment | `PLANNED` | Root `zod@^4.6` vs server `zod@^3.24`; JWT in `localStorage` | Evaluate `/api/*` proxy + cookie migration; align `zod` | P2 |
| `A11Y-001` | Skip Link, Focus Trap, ARIA, Labels & Contrast | `PARTIALLY COMPLETED` | `useDialogFocus.js`, `SelectOrCustom.jsx`, `index.css` (`#c83a06` buttons) | Run automated axe-core & NVDA/VoiceOver screen-reader checks | P0 |
| `PERF-001` | Cert Optimization, Preloader & Motion Tuning | `COMPLETED` | `public/certificates/` `5.91→1.88 MB`, `dist/` `8.06→3.97 MB`, `AdminLogin` `125.92→5.43 kB` | Run live Lighthouse CWV audit (`NEEDS VERIFICATION`) | P0 |
| `PERF-002` | Unused Root Form Deps & Prettier Cleanup | `PARTIALLY COMPLETED` | `package.json` (`react-hook-form`, `@hookform/resolvers`, `zod`); 7 remaining untouched unformatted files (down from 10) | Remove unused deps (owner decision) & format remaining 7 files | P2 |
| `PERF-003` | WebP/AVIF Pipeline & File Splitting | `PLANNED` | `Home.jsx`, `CareerManager.jsx`, `ProjectsManager.jsx` | Split monoliths; convert certs/shots to WebP/AVIF | P2 |
| `SEO-001` | Client `PageMeta`, JSON-LD, `robots.txt` & `sitemap.xml` | `PARTIALLY COMPLETED` | `index.html`, `PageMeta.jsx`, `BlogPost.jsx`, `public/robots.txt`, `public/sitemap.xml` (strict ISO-8601 `datePublished` guard) | Deduplicate `index.html` schema; add full dates when available | P1 |
| `SEO-002` | Route-Level OG Prerendering & Dynamic Sitemap | `PLANNED` | Specified in `PRD5.md` §4.6 | Add build prerender or Netlify Edge Function + auto sitemap | P1 |
| `TEST-001` | Automated Tests & GitHub Actions CI | `NOT STARTED` | No test runner or CI workflow (only `snake.yml`) | Add Vitest/RTL, Supertest & `.github/workflows/ci.yml` | P1 |
| `OPS-001` | Engineering `README.md` & Deployment IaC | `PLANNED` | `README.md` is GitHub Profile README; no `netlify.toml`/`render.yaml` | Move profile README to `naresh043/naresh043`; add setup/API README & IaC | P2 |

---

## D. Completed Work (Evidence-Backed)

- **Historical Milestones (`PRD1`–`PRD4`):** Migrated to `BrowserRouter`, Tailwind CSS v4, editorial dark/orange/cream system, Lenis + Framer Motion v12, dedicated Case Studies (`/projects/:slug`), custom Express + MongoDB + Cloudinary backend (`server/`), TanStack Query static fallback, Admin CMS CRUD portal, MongoDB Contact Inbox, `/blog/:slug` with fenced code blocks & `PostVote`, multi-image galleries, hit counters, SEO baseline, and populated live/GitHub URLs for all 5 projects.
- **Phase 2 Stabilization (`v5.1`, commit `8049db3`):**
  - Security: per-field server URL allowlist, frontend `getSafeHref` coverage, `validateObjectId` `400` guard, production 500 error masking, `CastError`/`11000`/`SyntaxError` handling, HMAC-SHA256 hashing (`hash.js`), upload magic-byte verification + buffer zeroing (`fileSignature.js`), CORS `403`, `/api` rate limit (`120/m`), stopped trusting client `emailSent`, cascade `PostVote` deletion, removed default `ADMIN_PASSWORD` fallback, added CSP & HSTS in `public/_headers`.
  - Bug fixes: shared `usePostVote` fixing broken optimistic voting, `CareerManager` preserving `sortOrder` on edit, `adminApi.getSkills()` preserving `architectureFlow`, `ProfileManager` deriving social handles dynamically, `Home.jsx` Bengaluru location & empty-featured fallback, unified `--nav-height: 60px`, retry-safe `analytics.js`, shared `clipboard.js`.
  - Accessibility: skip link + `<main id>`, `useDialogFocus` trap/escape/restore, `role="tablist"`/`aria-pressed` semantics, CMS form labels (`SelectOrCustom` `useId()`), Contact `aria-live`, global `:focus-visible`, reduced-motion overrides, `#c83a06` AA button contrast (~5.17:1), raised muted label opacity.
  - Performance: `public/certificates/` `5.91 MB → 1.88 MB` (-68.2%), `dist/` `8.06 MB → 3.97 MB` (-50.7%), `AdminLogin` `125.92 kB → 5.43 kB` (-95.7%), non-blocking `BootPreloader`, throttled `CustomCursor`/`ScrollProgressBar`, removed blur reveals, flattened nested motion wrappers, removed internal API-sleeping badge from public UI.
- **Existing-Feature Refinement Pass (`v5.1.1`, uncommitted):**
  - Auth & API: `AUTH_EXPIRED_EVENT` session sync on non-login `401`; `8000ms` snapshot timeout; Express `503` guard when MongoDB disconnected; public `publicId` projection stripping (`portfolio.js`, `projects.js`, `certificates.js`); `countsLimiter` (60/min) + `.limit(200)` projection on `GET /api/analytics/counts`; compound read indexes on `Project`, `Certificate`, and `Post`; email-or-phone validation on `contactSchema.contact`.
  - Public UX & Accessibility: URL-synced `Projects.jsx` (`category`, `q`, `view`); `Skills.jsx` category pills + reduced-motion orbs; `Blog.jsx` search + `409` `"Recorded"` state + `DevLogContent.jsx` `copyToClipboard` reuse; `BlogPost.jsx` ISO-8601 `datePublished` regex guard; `Contact.jsx` inline field errors + `noValidate` + `submittingRef` guard + social icon `onError`/`alt=""`; `Home.jsx` decoupled tagline + reduced-motion portrait + tightened stack scroll; `About.jsx`/`Resume.jsx`/`Certificates.jsx`/`ProjectCaseStudy.jsx` empty states, separator guards, and broken-image fallbacks; `CurvedLoop.jsx` reduced motion.
  - Admin CMS: `ProfileManager` blocking `isError`+Retry guard; `CareerManager` `isError`+Retry, `window.confirm` deletes, empty states; `CertificatesManager`/`PostsManager`/`ProjectsManager` `isError`+Retry, empty states, `Draft` badges, explicit `sortOrder` inputs; `InboxManager` `isError`+Retry + `busyId`; `AdminDashboard` `role="tablist"`/`isError`+Retry/KPI loading; `MediaDropzone` 10 MB limit, `onDropRejected` toasts, `brokenUrl` fallback.
  - Verified Checks: `npm run lint` (`0` errors, `0` warnings), `npm run build` (`8.90s`, `dist/` = `3.98 MB`), `node --check` on all `server/src/*.js`, `13/13` backend unit assertions (`verify_backend.mjs`), Vite preview HTTP `200` probe on 12 routes/assets, `7` untouched files remaining in `npm run format`.

---

## E. Partially Completed Work

- **`PORT-007` (Contact):** Code, validation, honeypot, rate limiting, `aria-live`, and DB Inbox are done; server stores `emailSent: false` (no server-side mailer) and live EmailJS/MongoDB delivery is `NEEDS VERIFICATION`.
- **`PROJ-002` (Case Studies & Galleries):** UI lightbox and CMS multi-image uploader are built; seeded projects have `gallery: []` and lack architecture diagrams.
- **`CMS-001`–`CMS-004` (MERN Stack, Auth, CMS, Analytics):** Full backend + frontend code complete; live Render/MongoDB/Cloudinary/Auth/Analytics execution is `NEEDS VERIFICATION`. Orphaned Cloudinary uploads on abandoned CMS forms remain unaddressed.
- **`SEC-002` (HMAC Secret):** Code complete; `IP_HASH_SECRET` is not yet configured in `server/.env` (logs warning & derives key from `JWT_SECRET`).
- **`SEC-003` (CSP/HSTS):** Headers added to `public/_headers`; live Netlify response headers & zero browser console CSP violations are `NEEDS VERIFICATION`.
- **`A11Y-001` (Accessibility):** Code-level controls complete; automated axe-core and screen-reader testing are `NEEDS VERIFICATION`.
- **`SEO-001` (Client SEO):** Complete client-side setup; `BlogPost.jsx` now omits non-ISO `datePublished` values until full `YYYY-MM-DD` dates are entered, and social crawlers still see homepage OG tags on sub-routes (`SEO-002`).

---

## F. Current Enhancement Work — Phase 7 Summary

### Phase 7 — Developer Activity & Social Integration
- **Objective:** Deliver a unified, accurate, cached GitHub activity & repository showcase plus Admin-managed curated LinkedIn updates inside NARESH.DEV with zero new dependencies.
- **Backend Changes:** Added `server/src/utils/memoryCache.js`, `server/src/models/GitHub.js` (`GitHubConfig`, `FeaturedRepo`), `server/src/models/LinkedInUpdate.js`, `server/src/services/githubService.js`, `server/src/services/linkedinService.js`, `server/src/routes/github.js`, `server/src/routes/linkedin.js`, `server/src/routes/adminDeveloper.js`, `server/src/scripts/testPhase7.mjs`; updated `server/src/config/env.js`, `server/.env.example`, `server/src/validators/schemas.js`, `server/src/routes/upload.js` (`linkedin` folder), and `server/src/index.js` (public `GET /api/github/*` graceful DB-optional guard).
- **Frontend Changes:** Added `src/utils/developerActivity.js`, `src/hooks/useDeveloperActivity.js`, `src/components/activity/{GitHubProfileCard,GitHubStatsBar,ContributionHeatmap,GitHubActivityFeed,RepositoryShowcase,LinkedInUpdatesSection}.jsx`, `src/pages/Activity.jsx` (`/activity`), `src/components/admin/{GitHubManager,LinkedInManager}.jsx`; updated `src/services/api.js`, `src/pages/admin/AdminDashboard.jsx`, `src/App.jsx`, `src/components/Navbar.jsx`, `src/components/layout/{Footer,CommandPalette}.jsx`, and `public/sitemap.xml`.
- **PWA Changes:** Added `naresh-public-activity-v1` `NetworkFirst` runtime route (1h max, exact public GET allowlist, excludes `/api/admin/*` and `Authorization` headers) in `src/sw.js`; extended `OfflineBanner.jsx` retry invalidation.
- **Security Considerations:** Backend-only `GITHUB_TOKEN` (zero `VITE_*` exposure; `dist/` secret scan = 0 hits), `verifyAdmin` + `Cache-Control: no-store` on all `/api/admin/*`, Zod v3 URL/domain allowlist (`linkedin.com` / `lnkd.in`), `getSafeExternalHttpUrl()`, React plain-text rendering, binary magic-byte upload checks.
- **Documentation Changes:** Updated `docs/PRD5.md` (`v5.1`) and `docs/project-status.md` (`v1.2`); added `docs/developer-activity-architecture.md` with Mermaid diagrams and API/cache/deployment specs.
- **Verification Results (Local Automated Checks):**
  - `node --test server/src/scripts/testPhase7.mjs`: **5/5 passed** (`memoryCache`, helpers/streaks/rename detection, Zod validation, mocked GitHub pagination + 429 + missing-token behavior, JWT `401`/`403`/`400`/`no-store` auth matrix).
  - `node --check`: **0 syntax errors** across all 12 backend modules.
  - `npm run lint`: **0 errors, 0 warnings**.
  - `npm run build`: **Succeeded** (`Activity` chunk `57.05 kB` / gzip `12.78 kB`, `dist/sw.js` 83 precached entries).
  - Prettier check on new Phase 7 files: **Formatted cleanly**.
  - `dist/` secret & SW scan: **0 secret hits**, `naresh-public-activity-v1` present, `/api/admin/` excluded, `/activity` in `sitemap.xml`.
  - Vite preview HTTP probe (`127.0.0.1:4177`): **14/14 routes/assets returned `200`** (including `/activity`, `/sw.js`, `/sitemap.xml`, `/manifest.webmanifest`, `/offline.html`).

### Phase 7.1 — Repository Display Controls & LinkedIn Display Debugging (Dec 21, 2026)
- **GitHub Repository Correction:** Live `GET /api/github/repositories` returned `125` unique repositories (`123` non-fork, `0` featured) via existing backend `Link: rel="next"` pagination, while `RepositoryShowcase.jsx` rendered all `125` simultaneously. Added initial `6`-card cap, `Show More Repositories` (`+6` step), `Show Less` (collapses to `6`), live `Showing X of Y repositories` counter, and synchronous visible-count reset on search/filter/sort/clear.
- **LinkedIn Debugging & Root Cause:** Verified end-to-end against live `http://localhost:5000` and MongoDB Atlas:
  - `GET /api/health` → `200` (`dbConnected: true`, `cloudinaryConfigured: true`).
  - `GET /api/linkedin/updates` → `200`, `{ source: "admin-curated", updates: [], categories: [...], fetchedAt }`, CORS allowed for `http://localhost:5173` and `https://nareshsanjeev.netlify.app`.
  - MongoDB Atlas `linkedinupdates` collection **exists with `0` documents** (no published posts or drafts). *(Also `featuredrepos`: `0`, `githubconfigs`: `[]`.)*
  - **Minor defect fixed:** `server/src/routes/linkedin.js` returned `Cache-Control: public, max-age=60` → changed to `no-cache` so Admin updates appear immediately online. Refined `LinkedInUpdatesSection.jsx` empty (`"No professional updates published yet."`) and error (`"LinkedIn updates are temporarily unavailable."`) states; removed unused `error` prop in `Activity.jsx`.
- **Files Changed:** `src/components/activity/RepositoryShowcase.jsx`, `src/components/activity/LinkedInUpdatesSection.jsx`, `src/pages/Activity.jsx`, `server/src/routes/linkedin.js`, `server/src/scripts/testPhase7.mjs`, `docs/PRD5.md`, `docs/project-status.md`, `docs/developer-activity-architecture.md`.
- **Verification Results (Phase 7.1):**
  - `node --test server/src/scripts/testPhase7.mjs`: **6/6 passed** (added LinkedIn empty/`no-cache`/draft-hide/publish/category/unpublish/delete/`imagePublicId`-strip/`500`-error test; made `GITHUB_TOKEN` assertion deterministic).
  - Live API probes (`http://localhost:5000`): `GET /api/linkedin/updates` verified `200` + `Cache-Control: no-cache`; `GET /api/github/repositories` verified `125` unique repos (`123` non-fork, `0` featured); `GET /api/github/contributions?range=last12m` verified `200`, `available: true`, `source: "github-graphql"`, `total: 379`.
  - `npm run lint`: **0 errors, 0 warnings**.
  - `npm run build`: **Passed** (`Activity` chunk `59.47 kB` / gzip `13.32 kB`, `dist/sw.js` `83` precached entries).
  - Prettier check on modified frontend files: **Formatted cleanly**.
  - Interactive webview browser QA: **Unavailable** (`no active webview browser windows connected to Language Server`); UI/responsive checks remain pending manual browser review.
- **Remaining Actions:** Publish initial curated LinkedIn updates via `/admin` → `LinkedIn`; optionally curate featured GitHub repos via `/admin` → `GitHub`; confirm `GITHUB_TOKEN` is also configured on production Render backend; verify `/activity` visually across desktop & mobile in a browser.

### Phase 7 Feature-Status Table

| Feature | Implementation Status | Verification Status |
| :--- | :--- | :--- |
| GitHub profile | Completed (code) | Unit/mocked HTTP tested; browser QA pending |
| Repository showcase (`Show More`/`Less`) | Completed (code) | Live API (`125` unique repos) + lint/build passed; interactive browser QA pending |
| Contribution graph (GraphQL) | Completed (code + local token) | Live local GraphQL verified (`379` contributions); prod Render env verification pending |
| GitHub activity feed | Completed (code) | Normalization/pagination tested; browser QA pending |
| Unified dashboard (`/activity`) | Completed (code) | Build, lint & HTTP 200 verified; interactive browser QA pending |
| LinkedIn updates | Completed (code) | `6/6` tests + live API/DB verified (`0` docs in DB); awaiting Admin's first published update |
| Admin CMS integration | Completed (code) | Auth/CRUD/publish-filter contract tested; live UI upload/save QA pending |
| PWA compatibility | Completed (code) | SW bundle allowlist/exclusion verified; live offline simulation pending |
| Accessibility | Completed (code) | ARIA/focus/contrast/non-color legend implemented; live axe/SR audit pending |

*(Historical note: prior `v5.1.1` refinement pass is committed in `c82d7f6`.)*

---

## G. Outstanding Bugs, Technical Debt & Runtime Checks

### Confirmed Bugs / Minor Defects (Code-Verified)
1. **Orphaned Cloudinary uploads on canceled forms:** `MediaDropzone` uploads immediately upon file drop (`ProjectsManager` gallery & `ProfileManager` resume/avatar) with no cleanup if admin cancels without saving.
2. **Unformatted untouched files (`npm run format`):** 7 untouched files fail Prettier check (`CurvedLoop.css`, `PageMeta.jsx`, `EditorialPageHeader.jsx`, `LenisContext.jsx`, `experience.js`, `useModalLock.js`, `usePortfolioData.js`). *(Down from 10 after `v5.1.1`.)*
3. **Bare-year post dates in static seed data:** `BlogPost.jsx` now omits invalid non-ISO `datePublished` values instead of emitting bare `"2025"`/`"2026"`; full `YYYY-MM-DD` publication dates can be populated via CMS when verified.

### Potential Issues / Technical Debt
- Unused root dependencies: `react-hook-form`, `@hookform/resolvers`, and `zod` (`v4`) remain in `package.json` after `AdminLogin.jsx` optimization (server uses `zod` `v3`).
- `CurvedLoop.jsx` is misnamed (renders an orbiting icon loop).
- Large monolithic components: `Home.jsx`, `CareerManager.jsx`, `ProjectsManager.jsx`.
- `Certificates.jsx` and `Blog.jsx` filter/search states are not yet synced to URL search params (`Projects.jsx` now is).
- `server/.env` has leading whitespace on `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` (`dotenv.parse` reads them accurately, verified boolean-only, but worth tidying).
- `README.md` uses a clashing cyan/indigo GitHub Profile layout rather than setup/API docs for this repo.
- Resume PDF download clicks aren't deduplicated (`GET /api/analytics/counts` is now rate-limited & capped at 200).
- Public phone number exposure in `index.html` JSON-LD increases scraping/spam risk.
- **No automated tests or CI pipeline** (`npm test` absent; only `snake.yml` workflow exists).

### Items Marked `NEEDS VERIFICATION` (Live Runtime)
- Express API startup & `GET /api/health` (`dbConnected: true`, `cloudinaryConfigured: true`).
- Admin login, full CRUD cycle across all managers, Cloudinary upload/delete cleanup.
- Contact form dual delivery (EmailJS + MongoDB Inbox storing `emailSent: false`).
- Online Dev Log voting (`200`, `409`, network failure recovery) and Analytics hit persistence.
- External live URLs & GitHub repos for all 5 projects (`Inventory`, `E-Tech`, `ConnectMeet`, `HomeBuild Tracker`, `Make My Marriage`).
- Netlify production CSP headers (zero console blocks for Google Fonts, Cloudinary, EmailJS, Render API, `docs.google.com` PDF iframe).
- Lighthouse scores, Core Web Vitals (`LCP`, `INP`, `CLS`), axe-core scan, screen-reader traversal, real-device iOS/Android Lenis scrolling, and OS reduced-motion rendering.
- Live `npm audit` vulnerability status on root and `server/` (offline in prior audit; `docs/project status.md` reported 4 remaining root advisories as of Dec 9, 2026).

---

## H. Blockers & Risks

- **Missing Secret Config (`SEC-002`):** `IP_HASH_SECRET` is unset in `server/.env` (and must be verified on Render). Without it, server logs a warning and derives an HMAC key from `JWT_SECRET`. *(No secret values disclosed.)*
- **External API Limitations:**
  - *GitHub (`GITHUB-001`):* Unauthenticated browser fetches hit `60 req/hr/IP`; contribution graph requires GraphQL token (server/Action secret only).
  - *LinkedIn (`LINKEDIN-001`):* No unrestricted public personal-posts API; scraping violates ToS → mitigated via CMS curation (`CMS-005`).
- **Cross-Domain Cookie Constraints (`SEC-004`):** Migrating JWT from `localStorage` to `HttpOnly` cookies across Netlify + Render fails under Safari ITP unless routed through a Netlify `/api/*` proxy rewrite.
- **Free-Tier Cold Starts (`CMS-001`):** Render sleep (30–50s) exceeds the 12s axios timeout, falling back to `src/data/*.js`; keep static files aligned when major content changes.
- **Third-Party Service Dependencies:** EmailJS quotas, Google Docs Viewer iframe reliability in `Resume.jsx`, Cloudinary free tier, Google Fonts CDN.
- **Deployment / Config Risk:** Missing `netlify.toml` / `render.yaml` IaC leaves hosting config implicit in dashboards.

---

## I. Upcoming Development Tasks

| Task ID | Feature ID | Description | Reason | Dependencies | Expected Outcome | Acceptance Criteria | Priority |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :---: |
| `T-01` | `SEC-002` | Set `IP_HASH_SECRET` in `server/.env` & Render; tidy indented `CLOUDINARY_*` keys | Eliminate key-derivation fallback warning | Env access (owner) | Dedicated HMAC secret active | Server boots with 0 security warnings; `/api/health` green | P0 |
| `T-02` | `CMS-001` / `SEC-003` | Execute live runtime QA checklist (API, DB, Cloudinary, EmailJS, CSP, axe, Lighthouse, mobile) | Verify Phase 2 changes against real services | Deployed/local API + creds | Verified production baseline | Zero CSP/console errors; CRUD/vote/contact pass; CWV recorded | P0 |
| `T-03` | `PROJ-002` / `PROJ-004` | Upload multi-image galleries & add demo/walkthrough notes for login-gated apps | Prevent recruiter login bounces & showcase UI depth | Screenshots / demo creds from owner | Rich galleries & zero dead-end CTAs | >=2–3 gallery shots on flagship apps; demo guidance visible | P1 |
| `T-04` | `PROJ-003` | Build static SVG architecture diagrams + interactive 4-role RBAC simulator | Highest-signal differentiator for MERN/RBAC hiring | Finalized project flows | Interactive case study proof | Simulator works offline on mobile & desktop; 0 heavy diagram libs | P1 |
| `T-05` | `GITHUB-001` | Implement daily GH Action `github-snapshot.json` (or cached `/api/github/summary`) + UI | Verifiable GitHub activity w/ zero client rate limits | Repo curation list from owner | Live repos, languages & SVG heatmap | Token never in `VITE_*`; fallback works; shows last-updated | P1 |
| `T-06` | `SEO-002` / `SEO-001` | Add route-level OG prerender / Edge Meta, dynamic `sitemap.xml`, ISO-8601 `BlogPosting` dates | Rich previews when sharing projects/posts on LinkedIn/X | Hosting confirmation (Netlify) | Dynamic route social cards | Social scrapers read route-specific title/description/image | P1 |
| `T-07` | `TEST-001` | Add Vitest + RTL, Supertest API tests & GitHub Actions CI (`lint`, `format`, `test`, `build`) | Catch regressions automatically & prove engineering rigor | Dev deps approved | Automated PR/push checks | CI green on all checks; auth/validation/vote/hook tests pass | P1 |
| `T-08` | `PERF-002` | Format remaining 10 files; decide & clean unused root RHF/Zod deps (or unify schemas) | Green `npm run format` & smaller `package.json` | Owner decision on RHF/Zod | Zero formatting drift or dead deps | `npm run format` exits `0`; build & lint pass | P2 |
| `T-09` | `CMS-005` / `LINKEDIN-001` | Build Curated Updates model, `/admin` tab & public LinkedIn milestones feed | Safe, maintainable LinkedIn presence | None | Zero-redeploy updates feed | Full CRUD + `getSafeHref` + responsive cards | P2 |
| `T-10` | `SKILL-001` | Group skills by layer with project-evidence links; optional `/resume` role toggle | Faster recruiter technical scanning | None | Scannable skills matrix | Clear categories; no fake percentages | P2 |
| `T-11` | `PORT-007` | Add backend email fallback, inline field errors & optional Turnstile | Eliminate single-point EmailJS failure | Email provider choice | Reliable inquiry alerts | Email delivered even if client EmailJS blocked | P2 |
| `T-12` | `OPS-001` / `PERF-003` | Write engineering `README.md`, add `netlify.toml`/`render.yaml`, split monoliths, WebP pipeline | Maintainability & reproducible deploys | Owner hosting details | Clean repo docs & IaC | Fresh setup works from `README.md` alone | P2 |
| `T-13` | `SEC-004` | Evaluate Netlify `/api/*` proxy + `HttpOnly` cookie migration & `zod` alignment | Eliminate `localStorage` JWT exposure | Render + Netlify prod confirm | Hardened session cookies | Login/refresh/logout verified over HTTPS | P2 |
| `T-14` | `DASH-001` | Build optional `/activity` public developer activity hub | Unified verifiable engineering snapshot | `GITHUB-001` & `CMS-005` | Clean public activity page | Sourced data only; zero private admin stats | P3 |

---

## J. Future Roadmap

1. **Foundation Stabilization (`v5.1` — Code Complete; Live QA Pending):** Bug fixes, fallback hardening, `dist/` rebuild, and live verification checklist (`T-01`, `T-02`).
2. **Security & Accessibility (`v5.1` — Code Complete; Audit Pending):** URL/ObjectId/magic-byte/HMAC/CSP/HSTS + focus trapping/ARIA/contrast; run live axe-core & CSP verification (`T-01`, `T-02`, later `T-13`).
3. **Performance & Architecture (`v5.2` — Partial):** Asset optimization done; remaining: `PERF-002` formatting/dep cleanup, URL-synced filters, monolith splits, WebP/AVIF pipeline, engineering `README.md` & IaC (`T-08`, `T-12`).
4. **Project Showcase Improvements (`v5.3` — Planned):** Multi-image galleries, demo guidance for login-gated apps, SVG architecture diagrams, interactive 4-role RBAC simulator (`T-03`, `T-04`).
5. **GitHub & Professional Integrations (`v5.4` — Planned):** Cached GitHub snapshot + SVG heatmap, Curated Updates CMS & LinkedIn milestone links, categorized Skills Matrix (`T-05`, `T-09`, `T-10`).
6. **Automated Testing, SEO & CI/CD (`v5.5` — Planned):** Route-level OG prerendering, dynamic sitemap, Vitest/RTL/Supertest + GitHub Actions CI, backend email fallback (`T-06`, `T-07`, `T-11`).
7. **Advanced Developer Platform Features (`v6.0` — Not Started):** Public `/activity` dashboard, Portfolio-as-a-Case-Study write-up, optional "Warm Paper" light theme, RSS feed (`T-14`).

---

## K. Change History

| Version | Date | Author | Summary |
| :--- | :--- | :--- | :--- |
| `1.3` | Dec 21, 2026 | Engineering Team | **Phase 7.1 corrective pass:** Added `RepositoryShowcase` `Show More Repositories` / `Show Less` (`6` initial, `+6` step); confirmed MongoDB `linkedinupdates` has `0` docs; fixed `GET /api/linkedin/updates` `Cache-Control: no-cache` and empty/error copy; recorded live local GraphQL contributions (`379`) and `6/6` passing tests. |
| `1.2` | Dec 20, 2026 | Engineering Team | Implemented **Phase 7 — Developer Activity & Social Integration** (`GITHUB-001`, `LINKEDIN-001`, `CMS-005`, `DASH-001`): backend services/models/routes/cache, `/activity` page, Admin CMS `GitHub` & `LinkedIn` tabs, SW allowlist caching, sitemap, `node:test` suite, and [developer-activity-architecture.md](./developer-activity-architecture.md). |
| `1.1` | Dec 20, 2026 | Engineering Team | Synced after uncommitted existing-feature refinement pass (`v5.1.1`): updated `PORT-002`–`007`, `PORT-009`, `PROJ-001`–`002`, `CMS-001`–`004`, `PERF-002`, `SEO-001`, check counts, and resolved defects. |
| `1.0` | Dec 20, 2026 | Technical PM / MERN Architect | Created hyphenated live tracker synchronized with [PRD5.md](./PRD5.md) and commit `8049db3`, preserving legacy [project status.md](./project%20status.md) untouched. |
