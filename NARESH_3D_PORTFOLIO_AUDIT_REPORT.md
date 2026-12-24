# NARESH.DEV — Complete Project Intelligence, Technical Audit & 3D Transformation Readiness Report

**Audit Date:** December 24, 2026  
**Repository:** `Naresh_Portfolio` (package name: `ashthetic-portfolio-final` v1.0.0)  
**Active Branch Audited:** `3Dwork` @ `7618432` (`feat: update .gitignore, remove backup patches, and enhance various components for improved performance and clarity`)  
**Audit Mode:** Strictly read-only — no source code, configs, dependencies, schemas, or existing build artifacts were modified.  
**Live URL Referenced in Metadata:** `https://nareshsanjeev.netlify.app/`

> **Evidence Policy:** Every finding below distinguishes between **(A) Verified Facts** observed directly in repository files or executed CLI checks, **(B) External Reference Context** gathered via web search metadata, and **(C) Recommendations / Architectural Assumptions**. No Lighthouse scores, FPS figures, secret values, or unverified runtime states are fabricated.

---

## Executive Readiness Summary Table

| Area | Current Status | Main Finding | Priority |
| :--- | :--- | :--- | :--- |
| **Frontend** | Strong / Healthy (`ESLint` 0 errors, Vite build passes) | React 18.3.1 + Vite 5.4.21 + Tailwind CSS v4 + Framer Motion 12 + Lenis 1.3.17 SPA with lazy routes and clean static fallback. Three form libraries (`react-hook-form`, `@hookform/resolvers`, `zod`) are installed but unused. | High |
| **Backend** | Strong / Production-Oriented (6/6 Phase 7 tests pass) | Express 4.22.3 + Mongoose 8.24.13 layered REST API with Helmet, CORS allowlist, Zod v3 validation, Multer magic-byte upload checks, rate limiting, and GitHub caching. No backend changes required for 3D UI. | Medium |
| **Database** | Well-Modeled (11 Mongoose collections/schemas) | MongoDB Atlas schemas cover Profile, Projects, Certificates, Posts, PostVotes, Experience, Education, Skills, ArchitectureLayers, ContactMessages, Analytics, AdminUser, GitHubConfig, FeaturedRepo, and LinkedInUpdate with targeted indexes. Live Atlas connection was not probed in this read-only audit. | Low |
| **UI/UX** | Polished 2D Editorial (Dark Industrial) | Cohesive `#0a0a0a` / `#EAE4D5` / `#E8470A` editorial identity with Barlow Condensed + Barlow + JetBrains Mono. Still reads as a conventional 2D card/grid portfolio with sticky Framer Motion panels. Live screenshots were not captured. | High |
| **3D Readiness** | Feasible — Needs Prep & Discipline | Existing `LenisProvider`, `MotionConfig reducedMotion="user"`, `ErrorBoundary`, lazy routing, and static-fallback hooks fit a **hybrid R3F v8 + HTML** architecture. Critical constraints: **React 18.3.1 requires R3F v8 (not v9)**, strict `public/_headers` CSP blocks WASM/workers by default, and `vite-plugin-pwa` precaches matching assets automatically. | Critical |
| **Performance** | Solid 2D Baseline (No 3D Yet) | Critical-path JS for `/` is **~571.4 kB raw (~182.3 kB gzip)**; CSS is **74.9 kB raw (~13.1 kB gzip)**. Project/certificate PNG/JPG images dominate `dist/` (3.2 MB of 4.4 MB total) and PWA precache is **2,304.37 KiB (83 entries)**. `Home.jsx` animates `filter: blur(6px)` inside a sticky stage. | High |
| **Mobile** | Well-Engineered Baseline | 364 `sm:`, 70 `lg:`, 45 `md:`, 15 `xl:` utility breakpoints, `syncTouch: false` in Lenis, safe-area insets, `44px` touch targets, PWA install flow, and responsive drawers. Must avoid heavy WebGL/post-processing on mid-range Android. | High |
| **Accessibility** | Above Average (Verify 3D Fallbacks) | Skip link, semantic landmarks, `useDialogFocus` trap, `aria-pressed`/`aria-live`/`role="tab"`, `MotionConfig reducedMotion="user"`, keyboard-accessible heatmap, and `#c83a06` darkened button contrast. Needs WebGL-disabled/reduced-motion equivalents and focusable DOM controls for any future 3D scenes. | High |
| **SEO** | Strong Metadata, Stale Built `dist/` | Dynamic `PageMeta` + JSON-LD (`Person`, `WebSite`, `SoftwareApplication`, `BlogPosting`, `BreadcrumbList`), `sitemap.xml`, and `robots.txt`. **`dist/index.html` is stale** (older than root `index.html`). CSR-only SPA relies on JS execution for per-route metadata. | Medium |
| **Security** | Strong Baseline, Minor Config Gaps | JWT `verifyAdmin`, bcrypt, Helmet, Zod validation, `safeUrl.js`, magic-byte upload checks, HMAC voter/IP hashing, and `no-store` on `/admin`. **Gaps:** JWT stored in `localStorage`, `IP_HASH_SECRET` absent in `server/.env` (falls back to derived `JWT_SECRET`), duplicate EmailJS keys in `.env`, and no CSP allowance yet for WASM if Draco/KTX2 is added later. | High |

---

## 1. Executive Summary

`NARESH.DEV` is a **full-stack MERN developer portfolio and custom Admin CMS**, not a simple static landing page. The application pairs a **React 18.3.1 + Vite 5.4.21 + Tailwind CSS v4** single-page application (with Workbox PWA support and a built-in static snapshot fallback) with a **Node.js + Express 4 + MongoDB/Mongoose + Cloudinary** backend (`server/`).

From a **3D transformation standpoint**, the repository is **architecturally ready for a disciplined, hybrid 3D transformation** — provided it does **not** blindly convert the entire application into a heavy, monolithic WebGL world. The existing site already possesses:

- An authentic **dark industrial editorial brand system** (`#0a0a0a` matte black, `#EAE4D5` warm bone/parchment, `#E8470A` vermilion accent, `#6366F1` indigo backend accent, `#10B981` emerald tools accent) that translates directly into architectural brutalist 3D materials, lighting, and volumetric moods.
- An existing **Lenis smooth-scroll context** (`src/context/LenisContext.jsx`) with `syncTouch: false`, `ResizeObserver`, and `prefers-reduced-motion` gating.
- **Zero backend blockers:** All portfolio content (profile, projects, skills, architecture layers, experience, education, blog posts, certificates, GitHub activity, LinkedIn updates, contact messages, analytics) is already served cleanly from a unified snapshot endpoint (`GET /api/portfolio`) plus Developer Activity endpoints, with graceful offline/static fallback (`src/data/*.js`).
- Clean **route-level code splitting** (`React.lazy` + `Suspense`) and `ErrorBoundary` wrapping.

However, **critical realities must govern the 3D phase**:

1. **React 18.3.1 constrains React Three Fiber to v8** (`@react-three/fiber@^8.x` + `@react-three/drei@^9.x`), not R3F v9 / Drei v10 (which require React 19).
2. **Existing `dist/` is out of sync** with root `index.html`, and **`vite-plugin-pwa`** precaches matching assets (`**/*.{js,css,html,png,svg,jpg,jpeg,webp,woff2,webmanifest}`) up to 3 MiB — unguarded 3D assets or textures could bloat PWA install downloads or hit precache ceilings.
3. **Strict CSP in `public/_headers`** (`script-src 'self'`) lacks `'wasm-unsafe-eval'` and `worker-src 'self' blob:`, which must be reviewed if Draco/Meshopt/KTX2 decoders or offscreen workers are introduced.
4. **Heavy asset weight & technical debt exist before 3D:** 3.2 MB of PNG/JPG images (zero WebP/AVIF), unused frontend dependencies (`react-hook-form`, `@hookform/resolvers`, `zod`), duplicate images across `assets/skills/` and `photos/project-img/`, 59 Prettier-flagged files (primarily CRLF/LF drift and formatting), and oversized files (`CareerManager.jsx` at 1,101 lines, `Home.jsx` at 1,006 lines, `ProjectsManager.jsx` at 875 lines).
5. **Recommended strategy:** Adopt a **Hybrid Multi-Scene Architecture** — keep typography, navigation, Admin CMS, Blog, Resume, Certificates, Activity tables, and Contact forms in crisp accessible HTML/CSS, and introduce **focused, procedural/lightweight R3F v8 3D stages** (principally on `/` and optionally `/skills`) driven by a single scroll/camera orchestration layer with immediate static/CSS fallback for mobile low-power, reduced-motion, and no-WebGL environments.

---

## 2. Actual Project Technology Stack

*Verified directly from `package.json`, `package-lock.json`, `server/package.json`, `server/package-lock.json`, `vite.config.mjs`, and source imports — NOT solely from documentation.*

### 2.1 Implementation Classification Matrix

| Technology | Declared / Locked Version | Classification | Evidence |
| :--- | :--- | :--- | :--- |
| **React / React DOM** | `^18.2.0` / **`18.3.1`** | **Actually implemented** | `src/main.jsx`, all pages/components |
| **Vite** | `^5.0.0` / **`5.4.21`** | **Actually implemented** | `vite.config.mjs`, verified scratch build |
| **React Router DOM** | `^6.14.1` / **`6.30.6`** | **Actually implemented** | `src/App.jsx` (`Routes`, `Route`, 14 paths) |
| **Tailwind CSS + `@tailwindcss/vite`** | `^4.3.5` / **`4.3.5`** | **Actually implemented** | `vite.config.mjs`, `src/index.css` (`@import "tailwindcss";`) |
| **Framer Motion** | `^12.43.0` / **`12.43.0`** | **Actually implemented** | 21 references across pages/motion components |
| **Lenis** | `^1.3.17` / **`1.3.17`** | **Actually implemented** | `src/context/LenisContext.jsx`, `useModalLock.js` |
| **TanStack React Query** | `^5.108.7` / **`5.108.7`** | **Actually implemented** | `src/main.jsx`, `usePortfolioData.js`, `useDeveloperActivity.js`, Admin managers |
| **Axios** | `^1.22.0` / **`1.22.0`** | **Actually implemented** | `src/services/api.js` |
| **cmdk** | `^1.1.1` / **`1.1.1`** | **Actually implemented** | `src/components/layout/CommandPalette.jsx` |
| **lucide-react** | `^0.552.0` / **`0.552.0`** | **Actually implemented** | 41 files across `src/` |
| **react-icons** | `^5.5.0` / **`5.5.0`** | **Actually implemented** | `Home.jsx`, `About.jsx`, `Skills.jsx`, `Contact.jsx`, `CurvedLoop.jsx` |
| **sonner** | `^2.0.8` / **`2.0.8`** | **Actually implemented** | `src/main.jsx` (`<Toaster>`), forms, clipboard, PWA, Admin |
| **@emailjs/browser** | `^4.4.1` / **`4.4.1`** | **Actually implemented** | `src/pages/Contact.jsx` |
| **react-dropzone** | `^20.2.1` / **`20.2.1`** | **Actually implemented** | `src/components/admin/MediaDropzone.jsx` |
| **vite-plugin-pwa (Workbox)** | `^1.2.0` / **`1.2.0`** | **Actually implemented** | `vite.config.mjs`, `src/sw.js`, `UpdateNotification.jsx` |
| **react-hook-form** | `^7.93.0` / **`7.93.0`** | **Installed but not currently used** | **0 imports** in `src/` |
| **@hookform/resolvers** | `^7.0.12` / **`7.0.12`** | **Installed but not currently used** | **0 imports** in `src/` |
| **zod (frontend)** | `^4.6.7` / **`4.6.7`** | **Installed but not currently used** | **0 imports** in `src/` (note major mismatch vs server `zod` v3) |
| **Express** | `^4.21.2` / **`4.22.3`** | **Actually implemented** | `server/src/index.js`, 12 route modules |
| **Mongoose (MongoDB)** | `^8.9.5` / **`8.24.13`** | **Actually implemented** | `server/src/config/db.js`, 11 model files |
| **JWT (`jsonwebtoken`)** | `^9.0.2` / **`9.0.3`** | **Actually implemented** | `server/src/routes/auth.js`, `server/src/middleware/auth.js` |
| **bcryptjs** | `^2.4.3` / **`2.4.3`** | **Actually implemented** | `server/src/routes/auth.js`, `server/src/scripts/seed.js` |
| **Helmet / CORS / rate-limit** | `8.3.1` / `2.8.6` / `7.5.1` | **Actually implemented** | `server/src/index.js`, route-specific limiters |
| **Cloudinary + Multer** | `2.11.0` / `2.5.0` | **Actually implemented** | `server/src/routes/upload.js`, `cloudinaryUpload.js`, `upload.js` |
| **zod (backend)** | `^3.24.1` / **`3.25.76`** | **Actually implemented** | `server/src/validators/schemas.js` |
| **dotenv / nodemon** | `16.6.1` / `3.1.11` | **Actually implemented** | `server/src/config/env.js`, `server/package.json` |
| **Three.js / R3F / Drei / GSAP / ScrollTrigger / GLSL** | None | **Missing** | 0 dependencies and 0 code references (GSAP is only mentioned historically in `docs/PRD.md`) |
| **TypeScript** | None | **Missing** | Pure JavaScript (`.js`/`.jsx`/`.mjs`) everywhere; no `tsconfig.json` |
| **Frontend Unit / E2E Test Framework** | None | **Missing** | No Vitest, Jest, React Testing Library, or Playwright |
| **Backend `node:test` Suite** | Node built-in (`v22.21.0`) | **Partially implemented** | `server/src/scripts/testPhase7.mjs` exists and passes 6/6 tests, but **no `"test"` script** in `server/package.json` |
| **GitHub Actions Contribution Snake** | `Platane/snk@v3` | **Documented / CI-implemented externally** | `.github/workflows/snake.yml` pushes SVG to `output` branch (used by `README.md`, not the React app) |
| **Official GitHub GraphQL Contributions** | Server-side GraphQL | **Partially implemented / Conditional** | Implemented in `server/src/services/githubService.js`; requires valid read-only `GITHUB_TOKEN` (key exists in `server/.env`, runtime value/scope not verified) |
| **Live LinkedIn Feed Sync** | Manual Admin CMS curation | **Documented as intentionally NOT live-synced** | Uses MongoDB `LinkedInUpdate` CRUD; no LinkedIn API scraping or OAuth |

**Runtime Environment Detected:** Node.js `v22.21.0`, npm `11.2.0`.  
**Legacy Doc Drift:** `docs/PRD.md` mentions GSAP, `Gallery.jsx`, `MasonryGrid`, `CardSwap`, `SplitText`, `ScrollStack`, `public/certs/`, and `src/CSS/*` — all from v1 and no longer present in the codebase.

---

## 3. Frontend Architecture

### 3.1 Core Configuration & Entry Point
- **Language:** Pure JavaScript (ES Modules, `"type": "module"` in `package.json`). **No TypeScript.**
- **Entry Point:** `index.html` → `src/main.jsx` → `src/App.jsx`.
- **Provider Stack (`src/main.jsx`):**
  1. `StrictMode`
  2. `QueryClientProvider` (`refetchOnWindowFocus: false`, `retry: 1`)
  3. `AuthProvider` (`src/context/AuthContext.jsx`)
  4. `BrowserRouter` (`react-router-dom`)
  5. `MotionConfig reducedMotion="user"` (`framer-motion`)
  6. `App` + dark-themed `Toaster` (`sonner`) with mobile safe-area offsets.
- **Vite Configuration (`vite.config.mjs`):**
  - Plugins: `@vitejs/plugin-react`, `@tailwindcss/vite`, `VitePWA` (`strategies: "injectManifest"`, `srcDir: "src"`, `filename: "sw.js"`, `registerType: "prompt"`, `injectRegister: false`, `manifest: false`).
  - Build target: `es2020`, `cssCodeSplit: true`, `sourcemap: false`.
  - Manual vendor chunks: `vendor-react`, `vendor-motion`, `vendor-data`, `vendor-ux`.
  - PWA precache glob includes `**/*.{js,css,html,png,svg,jpg,jpeg,webp,woff2,webmanifest}` with `maximumFileSizeToCacheInBytes: 3 * 1024 * 1024`, ignoring `certificates/**`, `nareshresume.pdf`, `naresh-og.jpg`, and Netlify config files.

### 3.2 Directory Map & Key File Responsibilities

| Path | Responsibility |
| :--- | :--- |
| `src/App.jsx` | App shell, `LenisProvider` toggle (`enabled={!isAdminRoute}`, `paused={paletteOpen}`), skip link, global motion HUD (`ScrollProgressBar`, `BootPreloader`, `CustomCursor`), `Navbar`, `Footer`, lazy-loaded `CommandPalette` (Ctrl/Cmd+K), PWA banners, `ErrorBoundary`, `Suspense`, and all 14 `<Route>` definitions. |
| `src/index.css` | Tailwind CSS v4 import, CSS custom properties (`:root`), base reset, `.skip-link`, `.font-display`/`.font-editorial`/`.font-mono-code`, `.studio-panel`, `.dot-grid-bg`, `.text-outline-watermark`, custom scrollbar, `cmdk` dialog styling, `.has-custom-cursor`, `prefers-reduced-motion`, standalone PWA overscroll, and `@media print`. |
| `src/sw.js` | Workbox service worker: precache shell (`directoryIndex: null`), network-only `/admin`, network-first public HTML (`4.5s` timeout + `offline.html` fallback), allowlisted network-first `/api/portfolio` (24h) and `/api/github/*` + `/api/linkedin/updates` (1h), cache-first Cloudinary images (14d, skips private/signed URLs), cache-first `/certificates/` (30d), network-first `/nareshresume.pdf` (7d), and Google Fonts caching. |
| `src/context/AuthContext.jsx` | Admin JWT token state in `localStorage` (`naresh_admin_token`), `/api/auth/me` verification on mount, `naresh-auth-expired` event handling, and immediate TanStack Query private cache purging on logout/expiry. |
| `src/context/LenisContext.jsx` | Global Lenis instance (`duration: 1.15`, `smoothWheel: true`, `syncTouch: false`, `wheelMultiplier: 0.95`, `autoResize: true`), `ResizeObserver` on `document.body`, orientation/visualViewport listeners, route-change instant scroll-to-top, and `scrollTo`/`stop`/`start`/`resize` API. |
| `src/services/api.js` | Axios instance (`baseURL` from `VITE_API_URL` + `/api` or `/api`, `12s` timeout), Bearer interceptor, HTML-response guard (catches misconfigured SPA fallback), 401 expiry broadcast, `formatApiError`, public read/vote/contact/analytics/GitHub/LinkedIn functions, multipart upload helper, and full `adminApi` object. |
| `src/hooks/usePortfolioData.js` | `usePortfolioQuery` with `STATIC_PORTFOLIO_SNAPSHOT` (`initialData`, `initialDataUpdatedAt: 0`, `refetchOnMount: "always"`, `staleTime: 15s`) + graceful fallback on API failure. Domain selectors: `useProfile`, `useProjects`, `useProjectBySlug`, `useCertificates`, `useSkillsData`, `useAboutData`, `usePosts`, `usePostBySlug`, `useAnalyticsCounts`, and unused `useApiStatus`. |
| `src/hooks/useDeveloperActivity.js` | Dedicated TanStack Query hooks for GitHub profile (`15m`), repos (`15m`), contributions (`30m`), infinite-scroll activity (`5m`), and LinkedIn updates (`2m`). |
| `src/hooks/useDialogFocus.js` / `useModalLock.js` | Accessible focus save/trap/Escape/restore and body-scroll + Lenis locking for dialogs and lightboxes. |
| `src/hooks/usePostVote.js` | Shared optimistic-safe Dev Log reaction hook with slug-canonical keys, in-flight ref guard, `409` duplicate handling, query cache sync, and offline `localStorage` fallback. |
| `src/hooks/usePWAInstall.js` | `useSyncExternalStore`-backed `beforeinstallprompt`, `appinstalled`, standalone mode, iOS Safari detection, 14-day banner dismiss cooldown, and online/offline listener. |
| `src/pages/*` | 12 public routes + 2 admin routes (all lazy-loaded via `React.lazy`). |
| `src/components/Navbar.jsx` | Sticky glassmorphic top bar (`--nav-height: 60px`), brand status cycle (`AnimatePresence`), 9 primary nav links with `layoutId` active underline, Command Palette trigger, and accessible mobile slide-over drawer. |
| `src/components/motion/*` | `BootPreloader.jsx` (non-blocking 650ms ribbon on `/` once per session), `CustomCursor.jsx` (fine-pointer spring halo), `EditorialPageHeader.jsx` (scroll-scrubbed watermark + title parallax), `ScrambleText.jsx`, `ScrollEffects.jsx` (`ScrollReveal`, unused `ScrollScaleStage`, unused `ScrollParallaxCard`, `ScrollParallaxImage`, `SpotlightCard`), `ScrollProgressBar.jsx` (top line + scroll-% back-to-top button). |
| `src/components/helpers/CurvedLoop.jsx` + `.css` | Pure CSS/Framer Motion 12-icon orbital tech ring around the Hero portrait (not WebGL). |
| `src/components/activity/*` | 6 Developer Activity widgets: `GitHubProfileCard`, `GitHubStatsBar`, `ContributionHeatmap`, `GitHubActivityFeed`, `RepositoryShowcase`, `LinkedInUpdatesSection`. |
| `src/components/admin/*` | 8 CMS managers + `MediaDropzone.jsx` + `SelectOrCustom.jsx`. |
| `src/components/blog/DevLogContent.jsx` | Custom safe block parser supporting inline `` `code` ``, fenced code blocks with copy button, bullet lists, and paragraphs (no `dangerouslySetInnerHTML`). |
| `src/components/layout/*` | `CommandPalette.jsx`, `ErrorBoundary.jsx`, `Footer.jsx`, `PageMeta.jsx`. |
| `src/components/pwa/*` | `InstallButton.jsx`, `InstallPrompt.jsx`, `IOSInstallGuide.jsx`, `OfflineBanner.jsx`, `UpdateNotification.jsx`. |
| `src/components/ui/ProjectPlaceholder.jsx` | Architectural wireframe fallback card with corner reticles and dot-grid. |
| `src/data/*.js` | Canonical static snapshot (`profile.js`, `experience.js`, `projects.js`, `certificates.js`, `skills.js`, `posts.js`) imported by frontend fallback **and** `server/src/scripts/seed.js`. |
| `src/utils/*` | `analytics.js`, `clipboard.js`, `developerActivity.js`, `safeUrl.js`. |

### 3.3 Routing Architecture (`src/App.jsx`)
14 declared routes (all lazy-loaded inside `<ErrorBoundary><Suspense>`):
- Public: `/`, `/projects`, `/projects/:slug`, `/skills`, `/architecture` *(alias to `Skills`)*, `/certificates`, `/resume`, `/about`, `/blog`, `/blog/:slug`, `/activity`, `/contact`, `*` (`NotFound`).
- Admin: `/admin/login`, `/admin` *(header/footer/Lenis/cursor/preloader/command palette suppressed via `isAdminRoute`)*.

### 3.4 State Management, Error Handling & Loading
- **Server state:** TanStack Query v5 (cache invalidation wired cleanly across all 8 Admin managers).
- **Auth & scroll state:** React Context (`AuthContext`, `LenisContext`).
- **PWA install state:** Custom external store via `useSyncExternalStore` (`usePWAInstall.js`).
- **Local UI state:** `useState`/`useRef` and URL query params on `/projects` (`category`, `q`, `view`, `project`).
- **Error boundaries:** Single route-level `<ErrorBoundary>` wraps `<Suspense><Routes>` inside `<main>`. **There is no dedicated WebGL ErrorBoundary yet.**
- **Loading states:** `PageLoader` spinner fallback for lazy routes, skeleton pulses on `/activity`, `isSubmitting`/`sending` button spinners on forms.
- **Asset handling:** 5 project screenshots and hero portrait are ES-imported from `photos/project-img/` and `src/assets/` (hashed & bundled by Vite). Certificates, OG image, resume PDF, icons, and social PNGs live in `public/` (served verbatim).

### 3.5 Compatibility Assessment for 3D & Motion Technologies

| Candidate Technology | Compatible with Current Frontend? | Notes & Gotchas |
| :--- | :--- | :--- |
| **Three.js** | **Yes** | Framework-agnostic ES module; works cleanly with Vite 5 (`es2020`) and React 18. |
| **React Three Fiber (R3F)** | **Conditional — v8 ONLY** | Installed React is **`18.3.1`**. Must use **R3F v8** (`@react-three/fiber@^8.17.x`). R3F v9 requires React 19 and will break/peer-conflict. |
| **Drei** | **Conditional — v9 ONLY** | Pair R3F v8 with **`@react-three/drei@^9.x`** (not v10, which targets React 19/R3F v9). |
| **GSAP + ScrollTrigger** | **Yes, with Lenis sync caveat** | Compatible with Vite 5 + React 18, **but** currently overlaps with Framer Motion (`useScroll`). Running Lenis + ScrollTrigger requires a single unified `raf` loop (`lenis.on('scroll', ScrollTrigger.update)` + `gsap.ticker`) instead of competing RAF loops. |
| **Lenis** | **Already installed (`1.3.17`)** | Active in `src/context/LenisContext.jsx`. Must disable/clean up redundant `requestAnimationFrame` if integrated with GSAP ticker. |
| **GLSL Shaders** | **Yes** | Inline template strings or Vite `?raw` imports work natively; optional `vite-plugin-glsl` not strictly required. |
| **WebGL Rendering** | **Yes, needs CSP/fallback** | Must handle `webglcontextlost`, `webglcontextrestored`, software WebGL fallback, and wrap `<Canvas>` in a dedicated ErrorBoundary. |
| **Post-Processing** | **Conditional** | `@react-three/postprocessing` v2 (for R3F v8) works on desktop, but heavy passes (bloom, SSAO, DOF) degrade mid-range Android severely. |
| **Responsive 3D Scenes** | **Yes** | Existing breakpoints + `ResizeObserver` + `matchMedia` patterns are already established. |

---

## 4. Backend Architecture

*Inspected across all files in `server/src/`.*

### 4.1 Project Structure & Express Pipeline (`server/src/index.js`)
- **Runtime:** Node.js ES modules (`"type": "module"`).
- **No separate Controller layer** — route files directly compose Zod validation, Mongoose models, and (for GitHub/LinkedIn) service modules (`server/src/services/`).
- **Middleware Order:**
  1. `app.set("trust proxy", 1)` (safe behind Render/reverse proxy for rate limiting & `req.ip`).
  2. `helmet()` (default HTTP security headers).
  3. `cors(...)` with strict allowlist from `ENV.CLIENT_ORIGINS` (returns `403` error for disallowed origins; permits missing `Origin` for server-to-server/curl).
  4. `express.json({ limit: "2mb" })`.
  5. Global `/api` rate limiter (`120 req/min`, skips `/health`).
  6. `GET /api/health` (reports `ok`, `dbConnected`, `cloudinaryConfigured`, `timestamp`).
  7. DB-readiness guard (`503` if `mongoose.connection.readyState !== 1`, bypassed for `/health` and `GET /github/*` so public GitHub degrades gracefully).
  8. 12 mounted route prefixes.
  9. `notFound` (`404`) + centralized `errorHandler` (maps `CastError`, `ValidationError`, duplicate key `11000`, `entity.parse.failed`, `entity.too.large`, masks 5xx stack details in production).
- **Startup:** Connects to MongoDB via `connectDB()` before calling `app.listen(ENV.PORT)` (exits `1` on DB connection failure).

### 4.2 Middleware, Services & Utilities
- `server/src/config/env.js`: Loads `.env`, **fails fast in production** if `JWT_SECRET` is missing, `< 24` chars, or contains `"insecure"`. Dev fallback secret `"dev-only-insecure-secret-change-me"`.
- `server/src/config/db.js`: Mongoose connection wrapper.
- `server/src/config/cloudinary.js`: Conditional Cloudinary v2 config.
- `server/src/middleware/auth.js`: `verifyAdmin` verifies Bearer JWT via `ENV.JWT_SECRET` and checks `decoded.role === "admin"`.
- `server/src/middleware/upload.js`: `multer.memoryStorage()`, `10 MB` cap, MIME allowlist (`image/jpeg`, `image/png`, `image/webp`, `application/pdf`).
- `server/src/middleware/validate.js`: `validateBody(schema)` parses with Zod `safeParse` and attaches `req.validated`.
- `server/src/middleware/validateObjectId.js`: `mongoose.isValidObjectId` guard (`400` on malformed IDs).
- `server/src/services/githubService.js` (1,076 lines):
  - Dependency-free `memoryCache` (`maxEntries: 80`) with TTLs (profile `20m`, repos `20m`, languages `60m`, contributions `45m`, activity `10m`), single-flight promise deduplication, and stale-while-error fallback.
  - AbortController `8s` timeout, pagination up to `10` pages, byte-language sampling (`12` repos, concurrency `4`), rate-limit header capture, `sanitizeHttpUrl`, username regex validation, streak calculation, GraphQL contribution calendar (honestly returns `available: false` when `GITHUB_TOKEN` is absent), and MongoDB `FeaturedRepo` metadata overlay (skips gracefully if DB is offline).
- `server/src/services/linkedinService.js` (67 lines): Mongoose CRUD + bulk reorder + Cloudinary orphan image deletion on replace/delete.
- `server/src/utils/cloudinaryUpload.js`: `uploadBufferToCloudinary` stream + best-effort `deleteFromCloudinary`.
- `server/src/utils/fileSignature.js`: Magic-byte verification for JPEG, PNG, WebP, and PDF (defeats spoofed `Content-Type` headers).
- `server/src/utils/hash.js`: HMAC-SHA256 `hashIp` (truncated 24 hex) and `hashVoter` (`ip::voterId` or `ip::ua`). Uses `IP_HASH_SECRET` when `>= 16` chars, else derives a domain-separated key from `JWT_SECRET` and emits a console warning.
- `server/src/utils/memoryCache.js`: Clean bounded Map TTL cache with single-flight dedupe.
- `server/src/validators/schemas.js` (453 lines): Strict Zod v3 schemas for every resource, URL protocol filtering (blocks `javascript:`, `data:`, control chars, backslashes, protocol-relative URLs), LinkedIn host allowlist (`linkedin.com`, `*.linkedin.com`, `lnkd.in`), GitHub username/repo regexes, and duplicate-entry `superRefine`.

### 4.3 Authentication & File Uploads
- **Login:** `POST /api/auth/login` (rate-limited `15 / 15 min`), compares `bcryptjs` hash, updates `lastLoginAt`, issues signed HS256 JWT (`JWT_EXPIRES_IN`, default `7d`).
- **Session Check:** `GET /api/auth/me` protected by `verifyAdmin`.
- **Upload Flow:** `POST /api/upload?folder=...` (`verifyAdmin`) → Multer memory buffer → magic-byte `detectFileSignature` match against `mimetype` → allowlisted Cloudinary subfolder (`projects`, `certificates`, `resume`, `avatar`, `linkedin`, `general`) → stream upload (`raw` for PDF, `image` otherwise) → zeroes buffer (`req.file.buffer.fill(0)`) in `finally`!

---

## 5. Database and API Architecture

### 5.1 Mongoose Models (`server/src/models/`)

| Model File | Collection / Key Fields | Indexes & Notable Rules |
| :--- | :--- | :--- |
| `AdminUser.js` | `email` (unique, lowercase), `passwordHash`, `role: ["admin"]`, `lastLoginAt` | Unique `email` |
| `Profile.js` | Singleton (`singletonKey: "primary"` unique), identity, `resumeUrl`/`resumePublicId`, `avatarUrl`/`avatarPublicId`, `professions[]`, `highlights[]`, `socialLinks[]` | Unique `singletonKey` |
| `Project.js` | `order`, `slug` (unique), `title`, `shortTitle`, `badge`, `category`, `tags[]`, `specs{}`, `summary`, `problem`, `solution`, `highlights[]`, `features[]`, `learnings[]`, `tech[]`, `image`/`imagePublicId`, `gallery[]`, `liveUrl`, `repoUrl`, `featured`, `published`, `sortOrder` | `{ published: 1, sortOrder: 1, order: 1 }` |
| `Certificate.js` | `title`, `org`, `date`, `category` (`tech`/`other`), `tag`, `description`, `img`/`imagePublicId`, `credentialUrl`, `published`, `sortOrder` | `{ published: 1, sortOrder: 1, date: -1 }` |
| `Post.js` | `slug` (unique), `title`, `date`, `readTime`, `tags[]`, `excerpt`, `sections[]`, `published`, `agreeCount`, `disagreeCount`, `sortOrder` | `{ published: 1, sortOrder: 1, date: -1 }` |
| `PostVote.js` | `postId` (ref `Post`), `voterHash`, `type` (`agree`/`disagree`) | Unique compound `{ postId: 1, voterHash: 1 }` |
| `Career.js` | **`Experience`** (`role`, `company`, `type`, `period`, `stack[]`, `bullets[]`, `sortOrder`) & **`Education`** (`degree`, `institution`, `location`, `board`, `scoreValue`, `year`, `iconType`, `sortOrder`) | Default `_id` |
| `Skill.js` | **`Skill`** (`name`, `category`, `iconKey`, `color`, `usedIn[]`, `sortOrder`) & **`ArchitectureLayer`** (`step`, `layer`, `accent`, `title`, `description`, `patterns[]`, `sortOrder`) | Default `_id` |
| `ContactMessage.js` | `name`, `contact`, `subject`, `message`, `status` (`new`/`read`/`archived`), `emailSent` (forced `false` server-side), `ipHash` | Default `_id` |
| `Analytics.js` | `metricKey` (unique), `entityType` (`project`/`post`/`resume`), `entitySlug`, `count`, `lastAt` | Unique `metricKey` |
| `GitHub.js` | **`GitHubConfig`** (`singletonKey` unique, `username`) & **`FeaturedRepo`** (`owner`, `repoName`, `repoKey` unique, `githubRepoId`, `isFeatured`, `isVisible`, `displayOrder`, `customLabel`, `customDescription`) | `{ isFeatured: 1, displayOrder: 1 }`, `{ isVisible: 1, displayOrder: 1 }` |
| `LinkedInUpdate.js` | `title`, `content`, `externalUrl`, `imageUrl`/`imagePublicId`, `category` (enum of 6), `publishedAt`, `isPublished`, `isFeatured`, `displayOrder` | `{ isPublished: 1, isFeatured: -1, displayOrder: 1, publishedAt: -1 }` |

### 5.2 Complete REST API Surface & Frontend Consumption

| Prefix | Method & Path | Auth | Frontend Caller |
| :--- | :--- | :--- | :--- |
| `/api/health` | `GET /api/health` | Public | `fetchApiHealth()` (`AdminDashboard`, unused `useApiStatus`) |
| `/api/auth` | `POST /login` (15/15m), `GET /me` | Public / Admin | `AuthContext`, `AdminLogin` |
| `/api/portfolio` | `GET /` (aggregated snapshot via `Promise.all`) | Public | `fetchPortfolioSnapshot()` → `usePortfolioQuery()` (supplies Profile, Projects, Certificates, Skills, ArchitectureFlow, Experience, Education, Posts, AnalyticsCounts in **1 request**) |
| `/api/projects` | `GET /`, `GET /:slug`, `GET /admin/all`, `POST /`, `PUT /:id`, `DELETE /:id` | Public / Admin | Admin `ProjectsManager` (public pages consume snapshot) |
| `/api/certificates` | `GET /`, `GET /admin/all`, `POST /`, `PUT /:id`, `DELETE /:id` | Public / Admin | Admin `CertificatesManager` |
| `/api/posts` | `GET /`, `POST /:id/vote` (20/m), `GET /admin/all`, `POST /`, `PUT /:id`, `DELETE /:id` | Public / Admin | `usePostVote()` & Admin `PostsManager` |
| `/api/career` | `GET/PUT /profile`, CRUD `/experience`, `/education`, `/skills`, `/architecture` | Public GET / Admin write | Admin `ProfileManager`, `CareerManager` |
| `/api/upload` | `POST /?folder=...` | Admin | `MediaDropzone` |
| `/api/contact` | `POST /` (8/15m), `GET /`, `PATCH /:id/status`, `DELETE /:id` | Public POST / Admin read/write | `Contact.jsx`, Admin `InboxManager` |
| `/api/analytics` | `POST /hit` (60/m), `GET /counts` (60/m), `GET /summary` | Public / Admin | `trackSessionHit()`, Admin `AdminDashboard` |
| `/api/github` | `GET /profile`, `/repositories?languages=true`, `/contributions?range=`, `/activity?page=&limit=`, `/summary?range=` (45/m) | Public | `useDeveloperActivity.js` (`summary` helper exported in `api.js` but unused) |
| `/api/linkedin` | `GET /updates?category=` | Public | `useLinkedInUpdatesQuery()` |
| `/api/admin` | `GET/PUT /github/featured`, `POST /github/refresh` (6/m), CRUD + `PUT /linkedin/updates/reorder` | Admin (`no-store`) | Admin `GitHubManager`, `LinkedInManager` |

### 5.3 Does the Backend Require Changes for a 3D Frontend?
**No mandatory backend modifications are required.** All data needed to populate 3D scenes (project cards, case studies, tech stack orbs, architecture layers, career milestones, contact rows, live GitHub/LinkedIn stats) is already exposed via clean JSON endpoints.

*Optional future enhancements (non-blocking):*
- Add optional `themeColor`, `accentColor`, `scenePreset`, or `preview3dUrl` fields to `Project` schema *only* if Admin CMS should curate per-project 3D materials or showcase pedestals.
- Add CDN-backed WebP/AVIF transformation flags (Cloudinary `f_auto,q_auto`) when uploading project/certificate screenshots so 3D plane textures download faster and match power-of-two sizing needs.
- Add an API response field or endpoint for `/sitemap.xml` dynamically if blog posts/projects grow beyond static sitemap maintenance.

---

## 6. Existing Feature Inventory

| Feature | Status | Responsible Files | Notes / Evidence |
| :--- | :---: | :--- | :--- |
| Home Page (4-Act Narrative) | **Complete** | `src/pages/Home.jsx` | Hero + Selected Work + Sticky Stack Breakdown + Philosophy + Contact Rows |
| Hero Section | **Complete** | `src/pages/Home.jsx`, `ScrambleText.jsx`, `CurvedLoop.jsx`, `src/assets/naresh-portrait.jpg` | Scroll-linked exit, orbital icon loop, floating portrait |
| About Section | **Complete** | `src/pages/About.jsx`, `src/data/experience.js` | Narrative, 3 core pillars, scroll-scrubbed rail |
| Skills & Category Filter | **Complete** | `src/pages/Skills.jsx`, `src/data/skills.js` | Interactive orbs + project traceability + category pills |
| Experience Timeline | **Complete** | `src/pages/About.jsx`, `src/data/experience.js`, `Career.js` | AlterSquare 5-mo internship (API + static fallback) |
| Education Timeline | **Complete** | `src/pages/About.jsx`, `src/data/experience.js`, `Career.js` | B.Tech 7.95 CGPA, Diploma 76%, SSC 80% |
| Projects Showcase | **Complete** | `src/pages/Projects.jsx`, `src/data/projects.js`, `ProjectPlaceholder.jsx` | 5 shipped projects, Grid & Spotlight views |
| Project Search | **Complete** | `src/pages/Projects.jsx` | URL-synced `?q=` search across title, summary, tech |
| Project Filters | **Complete** | `src/pages/Projects.jsx` | URL-synced `?category=` dynamic category/tag pills |
| Project Quick View Modal | **Complete** | `src/pages/Projects.jsx`, `useDialogFocus.js`, `useModalLock.js` | URL-synced `?project=` modal with Escape & focus trap |
| Project Case Studies | **Complete** | `src/pages/ProjectCaseStudy.jsx` | Spec strip, Challenge/Solution, Features, Gallery lightbox, Learnings, Next project, JSON-LD |
| GitHub Integration | **Complete** | `server/src/services/githubService.js`, `server/src/routes/github.js`, `src/components/activity/*` | Cached REST API proxy, rate-limit handling, graceful stale fallback |
| LinkedIn Integration | **Complete** *(curated, not live API)* | `server/src/models/LinkedInUpdate.js`, `linkedinService.js`, `LinkedInUpdatesSection.jsx`, `LinkedInManager.jsx` | Intentionally Admin-curated + authentic external links; no scraping |
| GitHub Repository Showcase | **Complete** | `src/components/activity/RepositoryShowcase.jsx` | Featured strip, search, language filter, sort, hide-forks, Show More/Less pagination |
| GitHub Contribution Activity | **Partially complete** | `ContributionHeatmap.jsx`, `githubService.js` | UI + GraphQL backend implemented & unit-tested; displays honest fallback notice if `GITHUB_TOKEN` lacks valid scope/token |
| Architecture Section | **Complete** | `src/pages/Skills.jsx` (`/skills` & `/architecture` alias), `src/data/skills.js` | 4-stage scroll-scrubbed request-to-persistence flow |
| Certificates Gallery | **Complete** | `src/pages/Certificates.jsx`, `src/data/certificates.js`, `public/certificates/*` | 8 certificates, tabs, search, keyboard lightbox, verify link |
| Resume / CV | **Complete** | `src/pages/Resume.jsx`, `public/nareshresume.pdf` | Executive snapshot, print CSS, desktop PDF iframe (Google Docs viewer for remote PDFs), mobile actions |
| Blog / Dev Log | **Complete** | `src/pages/Blog.jsx`, `src/pages/BlogPost.jsx`, `DevLogContent.jsx`, `src/data/posts.js` | Tag/search filter, quick-read modal, shareable `/blog/:slug`, fenced code blocks with copy, prev/next |
| Blog Voting | **Complete** | `src/hooks/usePostVote.js`, `server/src/routes/posts.js`, `PostVote.js` | HMAC-deduped `409` server persistence + offline localStorage fallback |
| Contact Form | **Complete** | `src/pages/Contact.jsx`, `server/src/routes/contact.js` | Client+server validation, honeypot `botcheck`, EmailJS + MongoDB dual delivery, `mailto:` fallback |
| Contact Inbox | **Complete** | `src/components/admin/InboxManager.jsx`, `server/src/routes/contact.js` | View, status (`new`/`read`/`archived`), delete, unread badge |
| Analytics | **Complete** *(lightweight)* | `src/utils/analytics.js`, `server/src/routes/analytics.js`, `Analytics.js` | Session-deduped project/post views + resume download counters; surfaced in Admin Overview & cards |
| Command Palette | **Complete** | `src/components/layout/CommandPalette.jsx` | Lazy `cmdk` dialog (`Ctrl/Cmd+K`) indexing routes, projects, posts, quick actions |
| Navigation | **Complete** | `src/components/Navbar.jsx`, `src/components/layout/Footer.jsx` | Sticky desktop nav (9 links) + accessible mobile drawer + footer |
| Admin Dashboard | **Complete** | `src/pages/admin/AdminDashboard.jsx`, `src/components/admin/*` | 9 tabs (Overview, Projects, Certificates, Dev Log, GitHub, LinkedIn, Career & Skills, Profile & CV, Inbox) |
| Admin Authentication | **Complete** | `src/pages/admin/AdminLogin.jsx`, `AuthContext.jsx`, `server/src/routes/auth.js`, `middleware/auth.js` | JWT + bcrypt + rate limiting + expiry cache purge |
| Content Management (CRUD) | **Complete** | `src/components/admin/*.jsx`, `MediaDropzone.jsx`, Cloudinary routes | Full CRUD for every entity + media upload + orphan Cloudinary cleanup |
| SEO & Dynamic Meta | **Complete** *(CSR caveats)* | `index.html`, `PageMeta.jsx` | Canonical, OG, Twitter, per-route JSON-LD; CSR requires crawler JS execution |
| Sitemap | **Complete** *(static)* | `public/sitemap.xml` | 18 URLs listed (`2026-12-09` to `2026-12-20`); manual updates needed for new CMS posts/projects |
| Robots Configuration | **Complete** | `public/robots.txt` | Allows `/`, disallows `/admin` & `/admin/login`, references sitemap |
| Responsive Design | **Complete** | `src/index.css`, Tailwind classes across all pages | Mobile-first grids, safe-area insets, responsive drawer & tables |
| Animations | **Complete** | `framer-motion`, `LenisContext.jsx`, `src/components/motion/*` | Scroll-linked parallax, scramble text, spotlight hover, boot ribbon, custom cursor |
| Accessibility | **Complete** *(needs manual screen-reader QA)* | `useDialogFocus.js`, `index.css`, ARIA across components | Skip link, focus trap, reduced-motion, contrast-adjusted buttons, numeric heatmap legend |
| PWA / Offline Mode | **Complete** | `vite.config.mjs`, `src/sw.js`, `manifest.webmanifest`, `public/offline.html`, `src/components/pwa/*` | Installable app, update prompt, offline banner, scoped API caching |
| Automated Frontend Tests | **Missing** | None | No Vitest / Playwright / RTL setup |
| TypeScript Strictness | **Missing** | None | Pure JS codebase |

---

## 7. Visual Design and UI/UX Audit

> **Visual Verification Notice:** An interactive browser subagent inspection was initiated and subsequently **canceled by the user** before capturing screenshots of the running local app. Therefore, **live desktop/mobile screenshots and computed visual telemetry were NOT captured in this audit.** All visual observations below are derived rigorously from source code (`src/index.css`, Tailwind classes, JSX composition, and asset files).

### 7.1 Current Design System (Source-Verified)
- **Color Palette (`src/index.css`, JSX):**
  - Primary Canvas: `#0a0a0a` (deep matte obsidian)
  - Elevated Surfaces: `#111111`, `#171717`, translucent `rgba(255,255,255,0.03)` glass panels (`.studio-panel` with `backdrop-filter: blur(10px)`)
  - Hairline Borders: `rgba(255,255,255,0.08)` / `border-white/10`–`15`
  - Primary Typography: `#EAE4D5` (warm bone/cream — far richer and more editorial than pure `#FFFFFF`)
  - Muted Typography: `rgba(234,228,213,0.68)` / `/65`–`/80` (check `/35`–`/45` subtle mono labels for WCAG contrast!)
  - Primary Brand Accent: **`#E8470A`** (vermilion / industrial safety orange); button fill darkened to **`#c83a06`** (hover `#a83004`) to preserve readable contrast with white text
  - Semantic Domain Accents: `#6366F1` (Backend / Indigo), `#10B981` (Tools / Emerald), `#38bdf8` (State / Sky)
- **Typography (`index.html`, `src/index.css`):**
  - Display: **`Barlow Condensed`** (uppercase, tight `-0.025em` tracking, `0.92` line height, bold/black `700`–`900`)
  - Editorial Body: **`Barlow`** (`300`–`600`)
  - Technical HUD / Code: **`JetBrains Mono`** (`400`–`600`, wide uppercase tracking `0.14em`–`0.28em`)
- **Spatial Motifs & Chrome:** Dot-grid background (`26px` radial grid), `4` corner L-bracket reticles in hero/placeholders, center crosshair hairlines, giant outlined stroke watermarks (`.text-outline-watermark`), `00 // HERO` / `01 / STUDIO ARCHIVE` index taxonomy, sticky glass header (`60px`), spring `layoutId` active nav underline, custom fine-pointer ring cursor.
- **Navigation Density:** 9 links + Index button in `Navbar.jsx` (`Home`, `Projects`, `Architecture`, `Certificates`, `Resume`, `About`, `Dev Log`, `Activity`, `Contact`). At `lg` (`1024px`), links drop to `text-[10px]` / tight padding to avoid wrapping — slightly crowded before `xl`.
- **Spacing & Layout:** `max-w-7xl` outer containers (`max-w-6xl` on Blog/Contact/CaseStudy, `max-w-5xl` on About/Resume), consistent `py-12`–`py-32` vertical rhythm.
- **Motion & Interaction:** `BootPreloader` (non-blocking top pill), `ScrambleText` hero reveal, hero `useScroll` scale/fade exit with curtain-overlap `Selected Work` section (`shadow-[0_-30px_80px_rgba(0,0,0,0.9)]`), pinned `210vh/260vh` Stack Breakdown with rotating CSS border square, `ScrubWord` philosophy text fill, `SpotlightCard` radial mouse glow, `ScrollParallaxImage`.

### 7.2 Why It Currently Reads as a Conventional 2D Portfolio
1. **Flat 2D Card/Panel Rhythm:** Despite strong editorial typography, almost every section resolves into rectangular hairline-bordered DOM boxes (`border-white/10`, `studio-panel`) stacked vertically.
2. **Simulated Depth Instead of Real Spatial Light:** The hero's orbital ring (`CurvedLoop.jsx`) is a flat 2D rotating circle of SVG icons, and the pinned Stack Breakdown "3D emblem" is a flat CSS square rotating in 2D (`rotate: 360`) with a blurred circle behind it.
3. **Isolated Static Screenshots:** Project case studies display flat `16:10` screenshots inside rectangular frames with subtle `y` parallax — no physical framing, camera inspection, or architectural spatial context.
4. **Disconnected Route Transitions:** Navigating between `/`, `/projects`, `/skills`, and `/about` hard-swaps flat pages rather than moving through a coherent visual language/world.
5. **High Text-to-Visual Ratio Above the Fold:** The hero mixes telemetry bar, eyebrow, 2-line display name, italic quote with hairlines, tagline, 3 buttons, portrait card, orbital icons, bottom role label, and scroll cue inside one viewport — energetic, yet busy on shorter laptop screens (`1280×720`).

### 7.3 What to Preserve vs Redesign for a Dark Industrial Architectural 3D Identity
- **Preserve (Zero Need to Abandon):**
  - The `#0a0a0a` + `#EAE4D5` + `#E8470A` + `#6366F1` + `#10B981` palette (remarkably compatible with brutalist concrete, brushed gunmetal, frosted obsidian glass, and warm tungsten/vermilion rim light — very aligned with `fighterready.com`'s dark/orange energy).
  - The `Barlow Condensed` + `Barlow` + `JetBrains Mono` typography pairing.
  - The reticle / crosshair / index-numbered architectural drafting language (`00 //`, `01 //`).
  - The clean Admin CMS, Command Palette (`⌘K`), PWA behavior, and fast readable sub-pages (`/resume`, `/blog`, `/activity`, `/certificates`, `/contact` forms).
- **Redesign / Elevate with 3D:**
  - Replace the flat Hero portrait + 2D `CurvedLoop` orbital icons with a **sculptural architectural hero centerpiece** (e.g., matte obsidian monolithic monolith/aperture + procedural glass/metal orbiting data rings + subtle volumetric vermilion edge glow + pointer parallax).
  - Upgrade Act 02 (`Stack Breakdown`) into a **genuine 3D layered exploded-stack sculpture** (3 physical planes/chassis shifting along Z/Y axis as you scroll from Frontend `#E8470A` → Backend `#6366F1` → Tools `#10B981`).
  - Upgrade Project Showcase (`Act 01` or `/projects` optional Exhibition view) into **angled brutalist display plinths / floating gallery frames** with perspective tilt and crisp real screenshots mapped as textures.
  - Upgrade `/skills` (`System Architecture`) into an **interactive 3D node-and-conduit circuit diagram** connecting UI → RTK Query → JWT RBAC → Express → MongoDB.

### 7.4 Where 3D Adds Value vs Where HTML/CSS Wins
- **3D Adds Real Value:** Home hero identity centerpiece, scroll-scrubbed 3D exploded stack narrative, architectural full-stack pipeline visualization, flagship project exhibition gallery, and atmospheric contact finale portal/horizon.
- **Keep in Crisp HTML/CSS:** Long-form case study prose, Dev Log reading + code blocks, GitHub contribution heatmap & filterable repository table, Resume/CV (must remain selectable, copyable & printable), Certificates preview/verification cards, Contact form inputs, Command Palette, Mobile Drawer, and the entire Admin CMS.

---

## 8. Current Code Quality

### 8.1 Automated Checks Executed (Read-Only)

| Command | Result | Details |
| :--- | :---: | :--- |
| `npm run lint` (`eslint .`) | **PASS (Exit 0)** | 0 errors, 0 warnings across `src/`, `src/sw.js`, and `server/**/*.js` (`eslint.config.js` React 18.2 flat config). |
| `npm run format` (`prettier --check "src/**/*.{js,jsx,css}"`) | **FAIL (Exit 1)** | **59 files flagged** with code style / line-ending differences (`CRLF` in older files like `Home.jsx`, `App.jsx`, `index.css` vs `LF` in newer Phase 7 files like `Activity.jsx`, `sw.js`). |
| `node --test server/src/scripts/testPhase7.mjs` | **PASS (Exit 0)** | **6/6 tests passed** in `15.5 s` (memoryCache TTL/dedupe/stale, GitHub helpers/streaks, Zod schemas, pagination/429/missing token, Admin JWT/403/`no-store`/ObjectId, LinkedIn CRUD/filtering). |
| `npx vite build --outDir <scratch>/dist-audit` | **PASS (Exit 0)** | Built `2,355` modules cleanly in `18.57 s` + Workbox SW (`92` modules, `1.56 s`), `83` precached entries (`2,304.37 KiB`). Workspace `dist/` was left untouched. |

*(Not executed: `npm run seed` [mutates DB], live API server startup [would require external MongoDB Atlas/network], `npm audit` [network disabled in sandbox], browser Lighthouse/FPS profiling [browser canceled].)*

### 8.2 Code Quality Strengths
- Consistent defensive URL sanitization (`getSafeHref`, `getSafeExternalHttpUrl`, backend `sanitizeHttpUrl` & Zod protocol checks).
- Zero `dangerouslySetInnerHTML`, `innerHTML`, or `eval(` calls found anywhere in `src/`.
- Clean separation of static fallback data (`src/data/*.js`) from API hooks (`usePortfolioData.js`, `useDeveloperActivity.js`).
- Clean `useDialogFocus` and `useModalLock` reusable accessibility hooks.
- Strong security hygiene in `server/src/routes/upload.js` (magic-byte sniffing + buffer zeroing).
- Console logging is minimal and disciplined (only 4 `console.error` calls in `src/`: `ErrorBoundary`, `UpdateNotification`, and 2 in `Contact.jsx`).

### 8.3 Notable Code Smells & Minor Bugs
- **Monolithic components:**
  - `src/components/admin/CareerManager.jsx` — **1,101 lines** (4 CRUD tabs in one file)
  - `src/pages/Home.jsx` — **1,006 lines** (hero + projects + sticky stack + philosophy + contact rows)
  - `src/components/admin/ProjectsManager.jsx` — **875 lines**
  - `src/pages/Projects.jsx` — **616 lines**
  - `src/pages/ProjectCaseStudy.jsx` — **613 lines**
  - `src/components/admin/LinkedInManager.jsx` — **603 lines**
  - `src/components/admin/ProfileManager.jsx` — **600 lines**
  - `src/components/admin/GitHubManager.jsx` — **592 lines**
  - `src/components/activity/RepositoryShowcase.jsx` — **580 lines**
  - `server/src/services/githubService.js` — **1,076 lines**
- **Scroll-blur repaint contradiction:** `src/pages/Home.jsx:631-633` animates `filter: "blur(6px)"` inside `AnimatePresence` during scroll-stage switches, despite `src/components/motion/ScrollEffects.jsx:5` explicitly prohibiting blur filter repaints for GPU efficiency.
- **Native blocking dialogs in Admin CMS:** 10 uses of `window.confirm(...)` across `CareerManager`, `CertificatesManager`, `GitHubManager`, `InboxManager`, `LinkedInManager`, `PostsManager`, `ProjectsManager` instead of accessible custom confirmation modals.
- **Unprotected `console.error` in production `Contact.jsx`:** Lines 125 & 140 log raw error objects unconditionally (unlike `ErrorBoundary` and `UpdateNotification`, which gate behind `import.meta.env.DEV`).
- **Stale `dist/` build:** `dist/index.html` (`2026-12-23T03:56:03Z`) differs from root `index.html` (`2026-12-23T04:04:30Z`) — different `<title>`, different OG description, and extra `og:image:width`/`height`/`type` tags present in `dist/index.html` that are absent in current `index.html`.
- **Duplicate `ScrambleText` / `Home` status cycle re-renders:** `Home.jsx` holds `activeStage` state that re-renders the entire 1,006-line `Home` component whenever `useMotionValueEvent` crosses `0.34` or `0.67` (low frequency, acceptable now, but **must** be isolated from any `<Canvas>` tree later so R3F never re-reconciles on page scroll state changes).
- **`setState` inside `SpotlightCard` mouse move:** `ScrollEffects.jsx:163` calls `setSpot({ x, y, active: true })` on every desktop `pointermove`, triggering React re-renders per card hover rather than updating CSS custom properties via refs. (Important to avoid repeating in 3D hover handlers.)
- **Potential `setTimeout` cleanup gaps:** Minor uncleaned `window.setTimeout` calls in `LenisContext.jsx:54,87`, `Navbar.jsx` (clean), `IOSInstallGuide.jsx:40`, `Home.jsx:206`, `BlogPost.jsx:127`, `DevLogContent.jsx:29` — low risk in SPA, but worth tightening during cleanup.
- **No ESLint `react-refresh` / `jsx-a11y` plugins** configured.

---

## 9. Technical Debt

| Category | Specific Finding | File(s) | Impact |
| :--- | :--- | :--- | :--- |
| **Unused Dependencies** | `react-hook-form` (`7.93.0`), `@hookform/resolvers` (`7.0.12`), `zod` (`4.6.7`) have **0 imports** in `src/`. Also frontend `zod` is v4 while server uses v3 (`3.25.76`). | `package.json`, `package-lock.json` | Inflated install surface & confusion |
| **Unused Exported Code** | `ScrollScaleStage`, `ScrollParallaxCard`, `useApiStatus`, `fetchGitHubSummary`, `getAnalyticsCounts` (check confirmed `useApiStatus` and `fetchGitHubSummary` unused in `src/`). | `ScrollEffects.jsx`, `usePortfolioData.js`, `services/api.js` | Dead code drift |
| **Duplicate Binary Assets** | Byte-identical SHA-256 duplicates: `assets/skills/e-learning.png` == `photos/project-img/e-learning.png` (`318,769 B`) and `assets/skills/inventory-order.png` == `photos/project-img/inventory-order.png` (`73,903 B`). *(Note: `assets/skills/*` is referenced by `README.md` via raw GitHub URLs — do not delete blindly.)* | `assets/skills/`, `photos/project-img/` | Repo bloat (~393 kB duplicated) |
| **Unreferenced Large Assets** | `assets/NareshSanjeev.png` (`866.6 kB`), `assets/photos/NareshPhoto.jpg` (`731.1 kB`), `assets/p_logo.png` (`47.7 kB`), `assets/authy-svgrepo-com.svg`, and `assets/skills/skills.svg` are unused in `src/` (and not cited in `README.md`). | `assets/` | Repo bloat (~1.65 MB unused) |
| **Legacy Package Naming** | Root `"name": "ashthetic-portfolio-final"` (typo & outdated name). | `package.json:2` | Branding/tooling hygiene |
| **Duplicate Docs** | Both `docs/project status.md` (legacy) and `docs/project-status.md` (current) coexist alongside `PRD.md`–`PRD5.md`. | `docs/` | Doc confusion |
| **Duplicate `.env` Keys** | Root `.env` defines `VITE_EMAILJS_SERVICE_ID`, `VITE_EMAILJS_TEMPLATE_ID`, `VITE_EMAILJS_PUBLIC_KEY` **twice**. *(Values not read or exposed.)* | `.env` | Config fragility |
| **Missing `IP_HASH_SECRET` in `server/.env`** | Falls back to HMAC-deriving from `JWT_SECRET` (reduced key separation + runtime warning). | `server/.env`, `server/src/utils/hash.js` | Security hygiene |
| **Formatting / Line-Ending Drift** | 59 files fail `prettier --check` due to mixed `CRLF` (legacy files) and `LF` (newer files), with no `.gitattributes` or `.editorconfig`. | `src/**/*` | Noisy diffs |
| **Stale Build Artifact** | `dist/` is out of sync with `index.html`. | `dist/index.html` vs `index.html` | Deployment confusion |
| **Missing `test` Script & Frontend Tests** | `server/package.json` lacks `"test": "node --test src/scripts/testPhase7.mjs"`; frontend has zero automated tests. | `package.json`, `server/package.json` | Regression risk during 3D refactor |
| **Tailwind / Vite Alignment** | `@tailwindcss/vite` `4.3.5` works today on Vite `5.4.21`, but monitor future upgrades; `eslint.config.js` hardcodes `react: { version: "18.2" }` while lockfile resolves `18.3.1`. | `eslint.config.js`, `package.json` | Minor tooling mismatch |
| **Oversized Files** | `Home.jsx` (1,006 lines), `CareerManager.jsx` (1,101 lines), `ProjectsManager.jsx` (875 lines), `githubService.js` (1,076 lines). | `src/`, `server/src/` | Harder to wire 3D cleanly without regressions |
| **Static Sitemap & Project Seed Sync** | `SEED_PROJECTS` in `server/src/scripts/seed.js` duplicates `src/data/projects.js` manually (with shorter `learnings` arrays!). `public/sitemap.xml` is static. | `server/src/scripts/seed.js`, `src/data/projects.js`, `public/sitemap.xml` | Content drift risk |

---

## 10. 3D Transformation Feasibility Study

Evaluation of all 12 candidate technologies specifically against `NARESH.DEV`'s React 18.3.1 + Vite 5.4.21 + Lenis 1.3.17 + Tailwind v4 + Workbox PWA codebase:

| # | Technology | Useful For | Compatible? | Necessary? | Performance Cost | Integration Risk | Verdict |
| :---: | :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| 1 | **Three.js** | Core WebGL scene graph, PBR materials, cameras, geometry, raycasting | **Yes** | **Yes** | ~150–170 kB gzip baseline (lazy-loaded!) + GPU RAM/fill-rate | Low (must dispose geometries/materials/textures on unmount) | **ADOPT** |
| 2 | **React Three Fiber (R3F)** | Declarative React lifecycle, hooks (`useFrame`, `useThree`), R3F event handling, state integration with TanStack Query data | **Yes — v8 ONLY** (`@react-three/fiber@^8.17.x`; v9 breaks React 18) | **Strongly recommended** (cleaner than raw imperative Three.js in React SPA) | Minimal overhead (~20–30 kB gzip over Three.js) | Medium (strict React 18 version pin; never trigger `setState` in `useFrame`) | **ADOPT (v8)** |
| 3 | **Drei** | `Environment`, `Lightformer`, `Float`, `Html`, `ContactShadows`, `OrbitControls`, `AdaptiveDpr`, `PerformanceMonitor`, `Preload`, `useTexture` | **Yes — v9 ONLY** (`@react-three/drei@^9.x`; v10 requires React 19/R3F v9) | **Yes (selective imports)** | Tree-shakeable; careless use of `ContactShadows`/`MeshReflectorMaterial` costs heavy GPU passes | Medium (avoid `Html` overuse on scroll, avoid heavy helpers on mobile) | **ADOPT (v9, selective)** |
| 4 | **GSAP** | Precision multi-beat camera splines, timeline choreography, smooth easing outside React re-renders | **Yes** | **Optional** (Framer Motion 12 + `THREE.MathUtils.damp` in `useFrame` already cover much of it) | ~25–30 kB gzip | Low–Medium (license OK for portfolio, but adds second motion engine alongside Framer Motion) | **OPTIONAL** |
| 5 | **GSAP ScrollTrigger** | Scrubbed pinned scroll timelines driving Three.js camera/uniform refs cleanly with Lenis | **Yes** (must sync via `lenis.on('scroll', ScrollTrigger.update)`) | **Optional** (strongly helpful **if** building multi-act scroll-linked camera choreography; otherwise a ref-based scroll progress listener suffices) | ~15 kB gzip extra on top of GSAP | Medium–High (sticky height conflicts with Lenis, iOS address-bar resize jitter, double RAF loops if miswired) | **OPTIONAL** *(adopt only for multi-act pinned camera)* |
| 6 | **Lenis** | Smooth wheel scroll synchronized with camera damping | **Already installed (`1.3.17`)** | **Yes (keep existing)** | Already in `vendor-ux` | Low (already has `syncTouch: false` and `prefers-reduced-motion` guard; just expose scroll velocity/progress ref cleanly) | **ADOPT (RETAIN)** |
| 7 | **Custom GLSL Shaders** | Architectural fog gradients, subtle brushed-grid floor shader, scanline/noise vignette, data-pulse conduits, holographic accent rims | **Yes** | **Optional (high visual ROI, tiny bundle)** | Very low CPU, low–moderate GPU (avoid large multi-octave raymarching loops) | Medium (GLSL precision differences on mobile GPUs; fallback to standard material if needed) | **ADOPT (sparingly)** |
| 8 | **Post-Processing** (`@react-three/postprocessing` v2) | Selective bloom on `#E8470A` LED accents, subtle vignette/tone-mapping/noise grain | **Yes (v2 for R3F v8)** | **No — NOT required** | **High** (multisampled FBOs + mip chains crush mid-range Android FPS & battery) | High (antialiasing conflicts, transparency/DOF glitches, WebGL2 memory overhead) | **OPTIONAL (desktop-only) / AVOID on mobile** |
| 9 | **HDRI & Environment Maps** | Realistic PBR metallic/obsidian specular reflections | **Yes** | **Yes — use procedural Lightformers!** | External `.hdr` adds 1–5 MB download; **procedural `<Environment frames={1}><Lightformer ... /></Environment>` costs 0 KB download!** | Low (as seen in `abs-sport-gym.fr` technique) | **ADOPT (procedural `Lightformer` `frames={1}`, avoid heavy `.hdr` files)** |
| 10 | **Procedural Geometry** | Architectural monoliths, bevelled frames, plinths, lattice grids, concentric orbital rings, conduit nodes, extruded emblems | **Yes** | **Yes** | **Zero network download**, instant first paint, easy instancing & LOD | Low (requires clean geometry/disposal helpers) | **ADOPT (primary asset strategy)** |
| 11 | **Texture Compression (KTX2 / Basis / WebP)** | Fast GPU-compressed textures for project screens or surface PBR maps | **Conditional** | **Not needed initially** (if procedural + compressed WebP screenshots are used) | KTX2 cuts VRAM 4–6×, **but** Basis WASM transcoder adds ~400–600 kB decoder + **requires CSP `'wasm-unsafe-eval'`** | High (CSP blocker in `public/_headers`, build pipeline complexity) | **AVOID initially; use WebP/AVIF for screen textures; revisit KTX2 only if external `.glb` models exceed ~1 MB** |
| 12 | **3D Asset Loading Strategies** (`GLTFLoader`, Draco, `useGLTF`, Suspense) | Loading custom Blender models | **Conditional** | **No** if staying procedural | Adds GLB + Draco WASM decoder + CSP `'wasm-unsafe-eval'` | High (network stall, precache conflict in `src/sw.js`, loading screen bloat) | **OPTIONAL (defer until a bespoke Blender hero asset is justified; keep outside SW precache)** |

### Simplest Architecture Capable of Delivering a Premium Experience
Do **NOT** add GSAP + Draco + KTX2 + external HDRIs + post-processing + physics engines all at once.

The **leanest, highest-craft stack** for `NARESH.DEV` is:
- **Existing:** React 18.3.1, Vite 5.4.21, Tailwind v4, Framer Motion 12 (for DOM HUD & subpages), Lenis 1.3.17 (smooth scroll + velocity ref).
- **Add ONLY (in future implementation phase):**
  1. `three` (pinned compatible with R3F v8)
  2. `@react-three/fiber@^8.17.x` (React 18 compatible!)
  3. `@react-three/drei@^9.x` (selective imports only!)
- **Add NO extra dependencies initially:**
  - Use **procedural geometry + Drei procedural `<Environment frames={1}>` Lightformers** instead of heavy `.glb` / `.hdr` downloads.
  - Use **lightweight custom GLSL shaders** for atmospheric drafting grids, subtle noise/fog, and vermilion data conduits instead of heavy post-processing bloom passes.
  - Use **Damped ref-driven scroll progress** (direct Lenis / `window.scrollY` → `THREE.MathUtils.damp` inside `useFrame`) instead of pulling in GSAP + ScrollTrigger right away — add `gsap` only if multi-beat keyframe timelines prove too complex in pure `useFrame` math.
  - Wrap the canvas in **React `lazy()`** so non-3D routes (`/resume`, `/blog`, `/activity`, `/admin`, `/contact`) pay **0 kB of Three.js**.

---

## 11. Recommended 3D Technology Stack (Version-Safe Blueprint)

| Layer | Recommended Package / Approach | Why |
| :--- | :--- | :--- |
| **Core 3D Engine** | `three` (compatible with R3F v8, e.g. `^0.169`–`0.170` verified at install time) | Avoids React 19 peer mismatches and Drei v9 API breaks |
| **React Renderer** | `@react-three/fiber@^8.17.x` | Native React 18.3.1 support |
| **Scene Helpers** | `@react-three/drei@^9.x` (`Environment`, `Lightformer`, `AdaptiveDpr`, `PerformanceMonitor`, `RoundedBox`, `Float`) | Minimal footprint, procedural lighting with `frames={1}` |
| **Smooth Scroll** | Existing `lenis@^1.3.17` | Already integrated, `syncTouch: false` preserved |
| **DOM Motion** | Existing `framer-motion@^12.43.0` | Already used across all 12 public pages |
| **Procedural Lighting** | Drei `Lightformer` studio rig + 1 key `directionalLight` + hemisphere/rim accents | Zero `.hdr` network cost, rich specular highlights on dark anodized metal & glass |
| **Shaders** | Custom GLSL (`ShaderMaterial` / `onBeforeCompile`) | Architectural grid floor, horizon fog gradient, animated conduit pulses |
| **Media Textures** | Convert `photos/project-img/*.png` → optimized **WebP** (≤1280px wide, <80–120 kB each) | Fast GPU upload without Basis/WASM CSP changes |
| **Optional Later** | `gsap` + `ScrollTrigger` (only if camera choreography needs scrubbed keyframe timelines), `@react-three/postprocessing@^2.x` (desktop-tier flag only) | Keep out of v1 core until greybox proves need |

---

## 12. Proposed 3D Scene Architecture

### 12.1 Architecture Decision: Continuous World vs Multiple Connected Scenes vs Hybrid

| Approach | Pros | Cons | Fit for `NARESH.DEV` |
| :--- | :--- | :--- | :--- |
| **Single Continuous 3D World** (entire site inside one full-screen canvas + ScrollControls) | Dramatic uninterrupted cinema; seamless camera flights | Kills DOM accessibility/SEO, breaks `/projects/:slug`, `/blog/:slug`, `/resume` printing, `/activity` tables, `/admin` CMS, severe mobile memory/thermal load, brutal maintenance | **Poor fit** (would destroy existing full-stack utility & 9 routes) |
| **Multiple Separate WebGL Canvases** (one `<Canvas>` per section/page) | Simple isolation per component | Browsers cap concurrent WebGL contexts (8–16 max, lower on iOS Safari → silent crashes!), duplicated GPU shaders/env maps | **Risky / Poor fit** |
| **Hybrid Single-Shell Stage + Crisp HTML/CSS** *(Recommended)* | **1 lazy-loaded persistent `<Canvas>`** behind/paired with the Home route (and optionally reused on `/skills`), while keeping real scrollable HTML sections, semantic headings, `/resume`, `/blog`, `/activity`, `/certificates`, `/contact`, and `/admin` 100% native DOM | Requires careful z-index, `pointer-events`, scroll-offset math, and DPR management | **BEST FIT** |

### 12.2 Scene-by-Scene Storytelling Proposal (Grounded in Actual Portfolio Data)

| # | Scene | Visual Concept & Mood | Purpose | Potential 3D Objects | Camera Movement | Scroll Interaction | Required Existing Data | Relevant React Components | Performance Risks | Mobile Adaptation |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **1** | **Immersive Introduction** | Dark drafting void (`#0a0a0a`) with receding architectural grid floor, subtle horizon fog, slow vermilion (`#E8470A`) aperture ring igniting | Establish premium craft within 2 seconds **without blocking LCP** | Procedural grid plane (GLSL shader), fine dust motes (`Points`, ≤250), thin chamfered steel aperture ring | Subtle forward dolly-in (`z: 9 → 6.8`), slight pointer parallax tilt | Entry settles quickly; first 15% scroll pushes camera deeper into scene | `profile.availability`, `profile.location` | New `HeroStage.jsx` paired with DOM `Home.jsx` hero HUD (no blocking preloader!) | Low if particle count capped and no bloom | Static CSS grid + CSS aperture glow on low-tier/reduced-motion; DPR clamped to `1.0`–`1.25` |
| **2** | **Developer Identity** | Sculptural dark anodized **monolith / core prism** framing a crisp high-res portrait plane (`naresh-portrait.jpg`) ringed by minimalist metallic orbital bands representing the core stack | Replace flat 2D `CurvedLoop` & floating portrait with iconic spatial presence | Chamfered brushed-metal monolith, portrait plane with glass rim bevel, 3 thin tilted orbital rings (Frontend/Backend/Tools colors) | Gentle mouse-tracked orbit (±6° yaw, ±3° pitch); no jarring auto-spin | Smooth vertical exit tilt + scale pullback as Act 01 curtains up | `profile.fullName`, `profile.role`, `profile.tagline`, `profile.avatarUrl` | `Home.jsx` hero text (HTML) + `IdentityCore.jsx` (3D) | Glass `transmission` is expensive — use Fresnel edge shader + low-roughness standard material instead | Simplified matte monolith with 1 ring or crisp framed 2D portrait fallback |
| **3** | **About & Career Journey** | Architectural **vertical datum rail** with glowing milestone markers floating subtly in side parallax beside readable HTML cards | Reinforce AlterSquare → B.Tech → Diploma → SSC progression visually without hurting text readability | Thin metallic rail geometry, faceted milestone beacon nodes (`InstancedMesh`), ambient architectural plinths | Subtle lateral drift as user scrolls through milestones | Scroll progress drives light pulse traveling down the rail | `experience[]`, `education[]`, `CORE_PILLARS` | `About.jsx` stays HTML-primary; optional lightweight ambient rail canvas or pure Framer Motion SVG rail (recommended!) | Running a WebGL canvas just for a line rail wastes GPU | **Keep pure HTML/Framer Motion** — 3D optional/unnecessary here |
| **4** | **Interactive Technology Ecosystem** | **Exploded 3-Tier Architectural Stack Chassis** — Frontend (`#E8470A`), Backend (`#6366F1`), Tools & DX (`#10B981`) as physical translucent plates hovering in isometric space | Replace the flat 2D rotating square in `Home.jsx` Act 02 with unmistakable spatial depth | 3 beveled layered chassis plates, embossed glowing corner pins, connecting vertical data columns, subtle floating instanced cubes for skill count | Isometric 3/4 orbit rotating smoothly from Stage 01 (top view) → Stage 02 (mid side profile) → Stage 03 (expanded exploded angle) | Direct scroll progress maps to Z/Y plate separation & active emissive highlight; clicking HTML tab pills smoothly damps camera to that tier | `STACK_STAGES` (Home), `skills[]` (from `useSkillsData`) | `StackExplosionScene.jsx` + accessible HTML overlay (`Home.jsx` Act 02) | Moderate (transparent layers + overdraw); cap overlap & avoid `MeshPhysicalMaterial` transmission | Replace with 2D isometric CSS/SVG exploded layers or reduced 3-plane untextured geometry at DPR `1` |
| **5** | **3D Project Exhibition** | Brutalist **gallery plinth / angled display frames** showcasing the flagship shipped projects (`Inventory & Order`, `E-Tech`, `ConnectMeet`, `HomeBuild`, `Make My Marriage`) | Turn static `16:10` screenshots into curated museum-grade artifacts | Angled obsidian display monoliths, subtle brushed frame rims, crisp WebP screenshot planes, subtle ground contact shadows (baked gradient quad, NOT dynamic shadow maps!) | Smooth lateral/arc dolly tracking the active featured project; hover tilts frame slightly (`±3°`) | Scroll advances through featured cards; clicking navigates directly to `/projects/:slug` case study | `projects[]` (`title`, `order`, `badge`, `image`, `slug`, `liveUrl`, `repoUrl`, `tech`) | `ProjectGalleryScene.jsx` (optional Home strip or `/projects?view=exhibition` mode); **keep Grid & Spotlight HTML views intact!** | **High if textures unoptimized** — convert screenshots to ≤1024px WebP; cap simultaneous high-res textures | Pure HTML Grid/Spotlight cards on mobile (best readability & touch usability) |
| **6** | **Full-Stack Architecture Visualization** | **4-Stage Spatial Request-to-Persistence Conduit** (`UI` → `RTK Query` → `JWT RBAC` → `Express + MongoDB`) rendered as interconnected architectural blocks linked by animated GLSL data-pulse beams | Elevate `/skills` (`/architecture`) into a signature developer showcase demonstrating real MERN engineering depth | 4 stepped architectural node blocks colored by `architectureFlow[].accent`, `TubeGeometry` / GLSL pulse lines, interactive floating skill orbs mapped via `usedIn[]` | Camera smoothly focuses selected layer when clicking DOM filter buttons or hovering a node | Vertical scroll illuminates Stage 01 → 04 sequentially; clicking a tech node highlights linked project beams | `architectureFlow[]`, `skills[]`, `projects[]` | New `ArchitectureScene.jsx` on `/skills` paired with accessible DOM legend & traceability panel | Moderate (`TubeGeometry` + animated shader uniforms — cheap if kept low-poly!) | Interactive vertical HTML timeline (existing `Skills.jsx`) |
| **7** | **GitHub & Developer Activity** | Optional **subtle ambient 3D contribution prism skyline** (miniature extruded bar field driven by real GraphQL days) — *only when `GITHUB_TOKEN` returns real data* | Add tasteful data-sculptural flair *without* replacing the accessible keyboard heatmap | Single `InstancedMesh` (≤371 boxes!) scaled by contribution count `0`–`4`, vermilion ramp matching `CONTRIBUTION_LEVEL_META` | Locked isometric low-angle camera with gentle drag/pointer tilt | Hover raycast updates a synchronized HTML `aria-live` readout (never fake data!) | `useGitHubContributionsQuery()`, `useGitHubRepositoriesQuery()` | Optional toggle inside `/activity` alongside existing `ContributionHeatmap.jsx` | Very low (`1 draw call` via `InstancedMesh`!) | **Skip 3D on mobile** — keep existing scrollable HTML heatmap & repo cards |
| **8** | **Professional Experience Timeline** | Architectural side-rail accents alongside `About.jsx` | Keep career credentials scannable for recruiters | Minimal — **do not force heavy 3D here** | N/A | Standard DOM scroll | `experience[]`, `education[]` | Retain `About.jsx` HTML timeline | N/A | Retain HTML |
| **9** | **Final Contact Environment** | Calm **architectural horizon / vermilion beacon portal** fading behind the giant `LET'S BUILD SOMETHING` contact rows on `/` (or minimal accent canvas on `/contact`) | Give the landing journey a resonant, memorable closing beat while preserving 1-click Gmail/Copy/GitHub/LinkedIn utility | Distant glowing vermilion aperture ring + reflective dark horizon grid fading seamlessly to `#0a0a0a` | Slow pullback & horizon settle | Subtle scroll-linked intensity lift as footer approaches | `profile.email`, `profile.socialLinks[]` | `Home.jsx` Act 04 HTML rows over `ContactHorizon.jsx` stage | Very low (reuses the single Home canvas!) | Pure CSS radial vermilion glow fallback |

### 12.3 Critical Takeaway on Scene Reuse
Only **one persistent `<Canvas>`** should mount on `/` (covering Scenes 1, 2, 4, optional 5, and 9 via smooth camera/group transitions synchronized with real HTML scroll sections). Secondary routes (`/skills` optional Scene 6, `/activity` optional Scene 7) should mount their own lazy `<Canvas>` **only when visited** (never concurrently with Home's canvas). All other routes (`/projects/:slug`, `/certificates`, `/resume`, `/about`, `/blog`, `/blog/:slug`, `/contact`, `/admin/*`) remain **100% crisp, fast HTML/CSS**.

---

## 13. Desktop and Mobile Strategy

| Tier / User Segment | Rendering Tier | DPR & Effects | Target Assets | Navigation / Fallback |
| :--- | :--- | :--- | :--- | :--- |
| **High-End Desktop** (`>= 1280px`, dedicated GPU / Apple Silicon) | `high` | `dpr={[1, 2]}`, procedural `Lightformer` env, subtle GLSL shaders, optional selective post-processing (off by default in v1), `antialias: true` | Procedural geometry + WebP `1024px`–`1280px` screen textures | Full interactive scroll-linked canvas + pointer parallax + HTML HUD |
| **Standard Laptop** (integrated Intel/AMD GPU, `1024–1440px`) | `medium` | `dpr={[1, 1.5]}`, `PerformanceMonitor` auto-downgrade to `dpr: 1` if frame time climbs, NO post-processing, NO dynamic shadow maps, `antialias: true` | Same procedural geometry, baked gradient contact planes | Same choreography with automatic DPR scaling |
| **Mid-Range Android / Mobile** (`< 768px` or `pointer: coarse` or `<= 4` hardware cores) | `low` / `static` | **Either** `low` (static ambient hero prism only, `dpr={1}`, `frameloop="demand"`, no scroll-scrubbed multi-scene transitions, no particles) **or** crisp static architectural render/CSS fallback | Zero WebGL downloads on `saveData` / low-memory (`deviceMemory <= 2`) devices | Existing native touch scrolling (`syncTouch: false`), full HTML Grid/Spotlight cards, crisp Framer Motion choreography |
| **Reduced-Motion Users** (`prefers-reduced-motion: reduce`) | `static` | **WebGL animation paused or static CSS fallback** (`frameloop="demand"` single frame or CSS poster), zero camera dolly, zero orbital rotation | Static CSS + high-res portrait/project images | Instant section jumps, full HTML content parity (honors existing `<MotionConfig reducedMotion="user">`) |
| **No-WebGL / Context-Lost Devices** | `fallback` | Detect `canvas.getContext('webgl2') || getContext('webgl')` + listen for `webglcontextlost` | Pure CSS architectural dot-grid + radial vermilion glow + existing `CurvedLoop` / `ProjectPlaceholder` | Zero blank screens, zero uncaught errors, 100% functional portfolio |

*Also note:* **Pause R3F rendering** (`frameloop="demand"` or pause via `visibilitychange` / `IntersectionObserver`) when the browser tab is hidden, when a modal/Command Palette opens, or when scrolled off-canvas.

---

## 14. Performance Baseline

*All byte measurements below are verified facts from the current build output — NO FPS or Lighthouse scores are invented.*

### 14.1 Current Production Build Metrics
Verified via non-destructive scratch build (`npx vite build --outDir <scratch>/dist-audit`, `BUILD_EXIT=0`, `18.57 s` app build + `1.56 s` SW build):

| Metric | Size (Raw) | Size (Gzip) | Notes |
| :--- | ---: | ---: | :--- |
| **Initial Entry JS** (`index-*.js`) | `88.05 kB` | `26.89 kB` | App shell, Navbar, Footer, providers |
| **`vendor-react`** | `164.89 kB` | `53.70 kB` | React 18.3.1, ReactDOM, React Router 6.30.6 |
| **`vendor-motion`** | `136.85 kB` | `45.28 kB` | Framer Motion 12.43.0 |
| **`vendor-data`** | `98.51 kB` | `33.74 kB` | TanStack Query v5 + Axios |
| **`vendor-ux`** | `52.19 kB` | `14.54 kB` | Lenis + Sonner |
| **Home Route Chunk** (`Home-*.js`) | `30.89 kB` | `8.17 kB` | + `0.85 kB` CSS (`0.42 kB` gzip) |
| **Global CSS** (`index-*.css`) | `74.09 kB` | `12.69 kB` | Tailwind CSS v4 + custom rules |
| **Critical-Path Code Total (`/`)** | **`~646.3 kB`** | **`~195.4 kB`** | Code only (excl. Google Fonts, images, SW) |
| **Lazy Route Chunks (Non-Home)** | | | `AdminDashboard`: `139.89 kB` (`30.80 kB` gz), `Activity`: `59.47 kB` (`13.31 kB` gz), `CommandPalette`: `58.18 kB` (`20.17 kB` gz), `Projects`: `15.62 kB` (`4.45 kB` gz), `ProjectCaseStudy`: `15.12 kB` (`4.64 kB` gz), `Contact`: `14.84 kB` (`5.13 kB` gz), others `5.6–9.8 kB` |
| **Pre-Existing `dist/` Total** | **`4.4 MB`** | — | `JS: 998.2 kB`, `CSS: 73.2 kB`, **`Images: 3.2 MB`** |
| **PWA Precache (`sw.js`)** | **`2,304.37 KiB`** | — | **83 precached entries** (`certificates/**` & PDF excluded) |

### 14.2 Largest Current Assets (Existing `dist/`)
1. `dist/certificates/guvi-figma-workshop.png` — **`419.5 KB`** (runtime-cached, not precached)
2. `dist/certificates/namaste-js.png` — **`337.8 KB`**
3. `dist/assets/e-learning-B2Fe1R2T.png` — **`311.3 KB`** *(precached AND used on `/`!)*
4. `dist/certificates/automotive.jpg` — **`231.2 KB`**
5. `dist/certificates/python-for-everybody.jpg` — **`207.5 KB`**
6. `dist/certificates/python-data-structures.jpg` — **`204.9 KB`**
7. `dist/certificates/10kcoders-full.png` — **`193.4 KB`**
8. `dist/certificates/product-design.jpg` — **`170.8 KB`**
9. `dist/assets/HomeBuildTracker-B4KJ41mr.png` — **`165.2 KB`** *(precached!)*
10. `dist/assets/makemymarriage-xZzmXuls.png` — **`144.8 KB`** *(precached!)*
11. `dist/assets/ConnectMeet-BIwWyYA_.png` — **`142.2 KB`** *(precached AND used on `/`!)*
12. `dist/nareshresume.pdf` — **`134.3 KB`**
13. `dist/assets/naresh-portrait-D9dhHPvL.jpg` — **`118.3 KB`** *(LCP image on `/`!)*

### 14.3 Responsive Breakpoints Audit
Counts across `src/**/*.{jsx,css}`: **`sm:` (364)**, **`lg:` (70)**, **`md:` (45)**, **`xl:` (15)**, **`@media` (5)**, **`2xl:` (0)**. The layout is genuinely mobile-first (`360px+`), with `100dvh`, `overflow-x: clip`, safe-area padding (`env(safe-area-inset-*)`), and `touch-action: manipulation`.

### 14.4 Key Risks of Adding a 3D Engine & Recommended Budgets
- **Bundle Jump:** `three` + `@react-three/fiber` + selective `@react-three/drei` adds **~180–250 kB gzip** in a lazy `vendor-3d` chunk. **Never** statically import Three.js in `main.jsx` or `App.jsx` — keep it strictly inside a lazy-loaded `SceneCanvas` chunk so First Contentful Paint of the HTML hero and all non-3D routes stay near the `195 kB gz` baseline.
- **PWA Precache Bloat:** Update `vite.config.mjs` `globIgnores` before adding any `.glb`, `.hdr`, `.ktx2`, `.wasm`, or `vendor-3d` chunk (unless intentionally offline-caching tiny chunks), otherwise SW installs will download megabytes in the background on cellular networks.
- **GPU Fill-Rate & Existing Blur:** Remove `filter: "blur(6px)"` in `src/pages/Home.jsx:631-633` and limit overlapping `backdrop-filter: blur(...)` layers above a live WebGL `<canvas>` (full-screen composited blur over animated WebGL triggers severe FPS drops on integrated laptops and Safari!).
- **Recommended 3D Performance Budgets (Targets to Measure Later):**
  - Lazy `vendor-3d` chunk: ≤ `260 kB gzip`
  - Active Home scene draw calls: ≤ `40` (use `InstancedMesh` for repeated nodes/particles)
  - Active triangles on desktop: ≤ `60k` (mobile low-tier: ≤ `15k` or fallback)
  - Zero dynamic shadow maps on mobile; baked radial shadow quads underneath plinths
  - Texture memory: WebP `1024px` max (`≤ 80–120 kB` per project screenshot), dispose textures on route leave
  - Zero `setState` inside `useFrame` (mutate refs directly)

---

## 15. SEO, Accessibility, and Security

### 15.1 SEO Audit
- **Implemented Well:** Rich `index.html` metadata (`google-site-verification`, canonical, robots, googlebot, OG, Twitter card, `theme-color`), dynamic route-level `PageMeta.jsx` updating `<title>`, canonical, OG/Twitter tags, and `<script type="application/ld+json">` (`Person`, `WebSite`, `CollectionPage`, `SoftwareApplication`, `SoftwareSourceCode`, `Blog`, `BlogPosting`, `AboutPage`, `ProfilePage`, `ContactPage`, `BreadcrumbList`). `public/robots.txt` blocks `/admin` and points to `public/sitemap.xml` (18 URLs).
- **Risks & Gaps:**
  1. **Stale `dist/index.html`** — missing/mismatched OG dimension tags (`og:image:width`, `og:image:height`, `og:image:type`, `twitter:image:alt`) relative to current `index.html`; rebuild before deploying and reconcile which version is authoritative.
  2. **SPA / Client-Side Rendering Limit:** Non-JS social scrapers (WhatsApp, LinkedIn, Slack, X) only see root `index.html` metadata for `/projects/:slug` and `/blog/:slug`.
  3. **Hardcoded Static `sitemap.xml`:** New CMS projects/posts will not appear automatically until regenerated.
  4. **3D SEO Rule:** Never render hero `<h1>`, project titles, summaries, links, or specs exclusively on a WebGL `<canvas>` or inside Drei `<Html>` without semantic SSR/DOM equivalents in the document flow.

### 15.2 Accessibility Audit
- **Implemented Well:** `.skip-link`, semantic `<header>`, `<nav>`, `<main id="main-content" tabIndex={-1}>`, `<footer>`, `<article>`, `useDialogFocus` focus trap + Escape + restore focus, `aria-modal`, `aria-pressed`, `aria-selected`, `aria-live` on status/heatmap/pagination, keyboard Arrow navigation on lightboxes, numeric `0–4` level symbols on the contribution heatmap (never color-only), `44px` minimum touch targets on mobile controls, global `<MotionConfig reducedMotion="user">`, `:focus-visible` vermilion outline, darkened `#c83a06` buttons.
- **Risks & Gaps:**
  1. **Low-opacity mono labels:** Several muted captions use `/35`–`/50` cream on `#0a0a0a` (e.g., `Home.jsx:264`, `CommandPalette.jsx:75,180`, `RepositoryShowcase.jsx:64`), which fall below WCAG AA 4.5:1 contrast — audit during visual QA.
  2. **3D Canvas Accessibility:** `<canvas>` must be `aria-hidden="true"` when decorative, paired with full keyboard-reachable HTML controls for stage jumps, project selection, and architecture layer inspection.
  3. **Photosensitivity / Vestibular Safety:** Camera dolly speed must stay calm, zero rapid strobing/chromatic aberration, and `prefers-reduced-motion` must freeze camera parallax and orbit rotations completely.
  4. **No automated a11y tooling** (no `eslint-plugin-jsx-a11y`, axe, or screen-reader verification logged yet).

### 15.3 Security Audit
*(Zero secret values from `.env` or `server/.env` are included here.)*
- **Implemented Well:**
  - `helmet()`, strict `CORS` allowlist, global + endpoint-specific `express-rate-limit` (`login: 15/15m`, `contact: 8/15m`, `vote: 20/m`, `hit/counts: 60/m`, `github: 45/m`, `github/refresh: 6/m`).
  - `ENV.NODE_ENV === "production"` fails fast on weak `JWT_SECRET` (`<24` chars).
  - Strict Zod validation across all write endpoints; server forces `emailSent: false` on public contact submissions; `validateObjectId` guards all `:id` params.
  - Magic-byte file signature check + memory-buffer zeroing on `/api/upload`; private/signed Cloudinary URLs excluded from SW caching; `no-store` on `/admin` headers and Express admin router.
  - Client `safeUrl.js` blocks `javascript:`, `data:`, `vbscript:`, backslashes, and protocol-relative URLs; zero `dangerouslySetInnerHTML`.
  - `public/_headers` ships `HSTS`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy`, `Permissions-Policy`, and a strict `Content-Security-Policy`.
- **Risks & Gaps:**
  1. **JWT stored in `localStorage`** (`AuthContext.jsx`, `api.js`) — standard for cross-origin Netlify↔Render SPAs, but readable if an XSS flaw is ever introduced. Prefer short TTL + strict CSP (`httpOnly; Secure; SameSite=None` cookies are a longer-term hardening option).
  2. **`IP_HASH_SECRET` absent in `server/.env`** — triggers fallback key derivation from `JWT_SECRET` (`server/src/utils/hash.js`). Add a dedicated 32+ char `IP_HASH_SECRET` in production.
  3. **Duplicate keys in root `.env`** (`VITE_EMAILJS_*` duplicated twice). Note also EmailJS public key is intentionally client-side; ensure domain restrictions are enabled in EmailJS dashboard.
  4. **CSP compatibility for future 3D decoders:** `public/_headers` currently sets `script-src 'self'` (no `'wasm-unsafe-eval'`, no `worker-src 'self' blob:`). Adding Draco/KTX2/Basis WASM later without updating CSP will break 3D loading in production on Netlify even if localhost works! *(Sticking to procedural geometry + WebP avoids widening CSP altogether!)*
  5. **Dependency vulnerabilities not audited:** `npm audit` could not run offline in the sandbox; run it on a networked machine before installing new 3D packages.

---

## 16. Reference Website Analysis

> **Access & Inspection Limitation:** As noted in Section 7, live interactive browser subagent inspection of these four websites was **canceled by the user**, so real-time visual captures, live scroll tests, computed fonts/colors, and DOM `canvas` counts were **NOT directly observed in a browser**. The analysis below combines **verified public metadata, Awwwards listings, and creator technical write-ups** retrieved via web search — without inventing unseen micro-details. Re-inspecting live pages directly is recommended prior to Phase 2 greyboxing.

### 16.1 `https://fighterready.com` *(Search-Verified Context)*
- **Source Verified:** Built by Launchcore Studios; Awwwards Honorable Mention (Oct 17, 2026). Combat sports matchmaking platform (boxing, kickboxing, MMA, Muay Thai).
- **Visual Identity & Color:** High-contrast dark aesthetic (`#080808` dark anchor) with electric orange (`#ff6a00`) accent — remarkably close to `NARESH.DEV`'s `#0a0a0a` + `#E8470A` DNA.
- **Tech / Interaction / Storytelling:** Combines **WebGL, Three.js, and GSAP** including an interactive 3D *Gym Walkthrough* paired with clean, functional mobile-first product UI (e.g., traffic-light bout safety checks).
- **Direct Inspiration for `NARESH.DEV`:** Proof that a **dark obsidian + safety-orange** aesthetic paired with purposeful spatial walkthroughs **and** utilitarian, ultra-clear product UI achieves Awwwards-level impact without sacrificing clarity.
- *Unverified (needs live look):* Exact font families, section pacing, and mobile FPS behavior.

### 16.2 `https://abs-sport-gym.fr/salle-des-trophees/` *(Search-Verified Context)*
- **Source Verified:** Created by Yan Berrabah (Aixor360) and documented on the official Three.js forum. Walkable 3D trophy room for ABS Sport Gym (Montpellier).
- **Tech Stack:** Three.js `0.186`, **R3F v9, Drei v10**, Vite, TypeScript *(note: `NARESH.DEV` is React 18 so must use **R3F v8 / Drei v9** instead of copying v9/v10!)*.
- **Key Architectural Lessons:**
  - **Procedural geometry over heavy downloads:** Trophies built procedurally via `LatheGeometry` + `TorusGeometry` — instant loads!
  - **Zero-download lighting:** Drei `<Environment>` composed of **`Lightformer` panels with `frames={1}`** baked once!
  - **Floor reflection:** `MeshReflectorMaterial` (use cautiously on mobile).
  - **Cross-device controls + URL hash rooms:** Desktop WASD/wheel + mobile tap-to-move/pinch-to-zoom; 5 interconnected rooms mapped to URL hashes (`#junior`, `#competition`, `#incontournables`, `#merci`).
- **Direct Inspiration for `NARESH.DEV`:** Adopt the **procedural geometry + `Lightformer frames={1}`** technique to keep 3D bundle/asset weight tiny while achieving rich metallic reflections on dark surfaces.
- *Unverified (needs live look):* Exact visual lighting mood, typography, and mobile responsiveness.

### 16.3 `https://konrad.design/` *(Search-Verified Context)*
- **Source Verified:** Portfolio of Konrad Makowski (independent web designer & former game/key-art artist on *Dying Light 2*), featured on Awwwards collections.
- **Tech / Interaction / Storytelling:** Built with Framer + custom code; blends crisp layout choreography with interactive scroll-linked **3D focal props** (noted in Awwwards showcases for playful 3D object interactions reacting to scrolling/gestures/tilting) and spatial depth.
- **Direct Inspiration for `NARESH.DEV`:** You don't need a sprawling walkable FPS world to feel memorable — **one hyper-intentional hero/scroll 3D focal metaphor** integrated cleanly into disciplined layout pacing creates stronger personality than cluttered scenes.
- *Unverified (needs live look):* Exact palette, typeface pairing, and WebGL vs pre-rendered video asset usage.

### 16.4 `https://guiferreira.com/en/#topo` *(Search-Verified Context)*
- **Source Verified:** Portfolio of Gui Ferreira (AI strategist, product designer, author, co-founder of Atomsix Studio); Awwwards Nominee across Portfolio, Technology, Interaction Design, and Web & Interactive.
- **Tech / Composition / Content:** Built with **Astro** prioritizing fast static delivery, crisp `.webp` imagery, clean typography, spatial polish, and strategic content density (projects for major tech brands, books, talks, frameworks).
- **Direct Inspiration for `NARESH.DEV`:** **Performance and executive clarity are part of luxury.** Pairing crisp typography, `.webp` assets, and high-trust engineering case studies keeps recruiters engaged rather than burying credentials behind gimmick controls.
- *Unverified (needs live look):* Exact hero visuals, 3D vs flat motion mix, and anchor-scroll choreography (`#topo`).

### 16.5 Synthesis

**5 Things That Make These Experiences Feel Premium:**
1. **Intentional Lighting & Material Restraint** — Dark matte stages lit by disciplined specular rim lights (`Lightformer` studios) instead of rainbow neon soup.
2. **Fast First Paint via Smart Assets** — Procedural geometry (`LatheGeometry`/bevels), baked 1-frame environments, and compressed `.webp` assets prevent painful multi-second preloaders.
3. **One Cohesive Accent & Visual Metaphor** — High-contrast dark base + disciplined electric accent (`#E8470A`) anchored around a memorable physical motif.
4. **Input-Responsive Spatial Choreography** — Gentle scroll/pointer-coupled motion that reacts cleanly without fighting user scroll intent.
5. **Product-Grade Utility Underneath** — Clear hierarchy, sharp typography, and genuine domain functionality (case studies, safety checks, talks) coexist effortlessly with visual craft.

**3 Opportunities to Build a More Distinctive Developer Portfolio (`NARESH.DEV`):**
1. **Interactive Architectural Engineering Metaphor:** Instead of generic floating cubes or spinning globes, turn Naresh's real **4-Role JWT RBAC + RTK Query + Express + MongoDB** architecture into an interactive physical 3D **exploded blueprint / circuit chassis** powered by live MongoDB CMS data.
2. **Live Data Sculpture:** Connect real cached **GitHub contribution intensity** and **shipped project stats** to tasteful low-draw-call `InstancedMesh` geometry so the 3D scene reflects *authentic live engineering work*, not fake filler numbers.
3. **CMS-Driven Exhibition + Instant Developer Utility:** Pairing an award-grade spatial showcase with `⌘K` Command Palette, shareable Markdown Dev Log, offline PWA, and live Admin CMS sets `NARESH.DEV` apart from static brochure portfolios.

**5 Design Mistakes to Avoid:**
1. **Blocking 5–10 second preloaders** waiting on giant `.glb` / `.hdr` downloads (kills recruiter bounce rate and destroys LCP).
2. **Rendering readable text inside WebGL canvases** (hurts sharpness, SEO, screen readers, text selection, and printability).
3. **Forcing FPS/WASD-only navigation** where recruiters just want to scroll and click Resume PDF in 10 seconds.
4. **Overusing post-processing bloom, DOF, and glass transmission** that turn laptop fans into jet engines and drop mid-range Android to unplayable frame rates.
5. **Copying dark-gym or skateboard themes literally** — `NARESH.DEV`'s identity is **precision industrial software architecture**, not sports/gaming gimmicks.

---

## 17. Recommended Future Architecture

### 17.1 Target Modular Structure (Proposed — Not Implemented)

```text
src/
├── components/
│   └── scene/                        # [NEW] Entirely lazy-loaded 3D subsystem
│       ├── SceneErrorBoundary.jsx    # Dedicated WebGL crash & context-lost fallback
│       ├── SceneCapabilities.js      # GPU/WebGL2/mobile/saveData/reducedMotion tier detector
│       ├── PortfolioCanvas.jsx       # Single persistent Home <Canvas> (dpr, PerformanceMonitor, env)
│       ├── EnvironmentRig.jsx        # Procedural <Environment frames={1}> Lightformers + key/rim lights
│       ├── CameraRig.jsx             # Damped scroll progress + subtle pointer parallax controller
│       ├── ScrollStore.js            # Mutable ref-based scroll progress/velocity (zero React re-renders!)
│       ├── objects/
│       │   ├── GridFloorShader.jsx   # Lightweight GLSL architectural drafting floor + horizon fog
│       │   ├── IdentityCore.jsx      # Act 00 beveled monolith + portrait plane + orbital rings
│       │   ├── StackExplosion.jsx    # Act 02 3-tier Frontend/Backend/Tools chassis plates
│       │   ├── ProjectPlinths.jsx    # Optional Act 01 angled gallery frames with WebP textures
│       │   ├── ContactHorizon.jsx    # Act 04 calm vermilion aperture horizon
│       │   └── AmbientParticles.jsx  # ≤250 GPU Points (high/medium tier only)
│       ├── skills/
│       │   └── ArchitectureScene.jsx # [OPTIONAL] Lazy <Canvas> for /skills 4-layer conduit diagram
│       └── fallbacks/
│           └── StaticStageFallback.jsx # CSS dot-grid + radial glow + crisp portrait/SVG fallback
```

### 17.2 Architecture Mechanics
- **Scene & Camera Management:** A single `PortfolioCanvas` mounted behind `Home.jsx`'s scrollable HTML acts (`position: fixed; inset: 0; pointer-events: none; z-index: 0`), with HTML sections layered cleanly (`z-10`) and interactive 3D hit targets opted in selectively. `CameraRig` reads normalized scroll progress from `ScrollStore.js` (mutable object mutated inside `Lenis` scroll listener — **zero React `setState` per frame**!) and interpolates camera position/lookAt with `THREE.MathUtils.damp`.
- **Lenis Synchronization:** Expose a lightweight `subscribeScroll(cb)` callback in `LenisContext.jsx` alongside `scrollTo/stop/start`. If `GSAP ScrollTrigger` is added later, drive Lenis via `gsap.ticker` and remove Lenis's standalone `requestAnimationFrame` loop so there is strictly **one RAF source of truth**.
- **Data Integration & API Compatibility:** Pass existing `useProfile()`, `useProjects()`, and `useSkillsData()` outputs straight into scene props — **100% compatible with both MongoDB live API and `STATIC_PORTFOLIO_SNAPSHOT` fallback**.
- **Loading & Fallback Architecture:** `PortfolioCanvas` is loaded via `React.lazy` inside `SceneErrorBoundary` **after** initial HTML hero paint (`requestIdleCallback` or post-mount). If `SceneCapabilities` detects no WebGL2, `prefers-reduced-motion: reduce`, `saveData`, or `low` mobile tier, `StaticStageFallback` renders instantly with **zero Three.js bytes downloaded**!
- **Asset Management:** Convert `photos/project-img/*.png` and `src/assets/naresh-portrait.jpg` to `.webp` (and retain PNG fallback only if needed), cap width at `1024–1280px`. Exclude future `*.glb`, `*.hdr`, `*.ktx2`, `*.wasm` and optionally `vendor-3d-*.js` from `vite-plugin-pwa` precache (`globIgnores`).
- **Performance Monitoring (Future Dev Tooling):** Pair Drei `<PerformanceMonitor>` (auto-downgrading DPR `2 → 1.5 → 1` on frame dips) with an optional dev-only `?debug3d=1` overlay showing draw calls, triangles, geometries, textures (`gl.info.render` / `gl.info.memory`).

### 17.3 File Impact Matrix (Retain / Modify / Create)

- **Retain Unchanged:** Entire `server/` backend, `src/services/api.js`, `src/hooks/usePortfolioData.js`, `src/hooks/useDeveloperActivity.js`, `src/hooks/useDialogFocus.js`, `src/hooks/useModalLock.js`, `src/hooks/usePostVote.js`, `src/hooks/usePWAInstall.js`, `src/context/AuthContext.jsx`, `src/components/admin/*` (all 10 files), `src/pages/admin/*`, `src/pages/Blog.jsx`, `BlogPost.jsx`, `Resume.jsx`, `Certificates.jsx`, `Activity.jsx`, `Contact.jsx`, `NotFound.jsx`, `CommandPalette.jsx`, `PageMeta.jsx`, `src/data/*`.
- **Modify Lightly (During Future Implementation):**
  - `package.json`: Remove unused `react-hook-form`, `@hookform/resolvers`, `zod`; add `three`, `@react-three/fiber@^8`, `@react-three/drei@^9`.
  - `vite.config.mjs`: Add `vendor-3d` manual chunk + exclude heavy 3D assets from PWA precache.
  - `src/context/LenisContext.jsx`: Expose ref-based scroll progress/velocity subscription (and optional GSAP sync hook).
  - `src/pages/Home.jsx`: Decompose into smaller section components; mount lazy `PortfolioCanvas` / `StaticStageFallback`; remove `filter: blur(6px)`.
  - `src/pages/Skills.jsx`: Optional toggle/embed for lazy `ArchitectureScene`.
  - `src/components/motion/ScrollEffects.jsx`: Refactor `SpotlightCard` to CSS custom properties instead of `setState` on `pointermove`.
  - `public/_headers`: **Unchanged** if staying procedural + WebP; update CSP only if WASM/Draco is later adopted.
  - `photos/project-img/*` & `src/assets/naresh-portrait.jpg`: Generate optimized WebP versions.
- **Genuinely New Files:** `src/components/scene/*` tree outlined in Section 17.1 + optional `src/utils/sceneAssets.js` disposal helpers + `.gitattributes` (normalize LF/CRLF).

---

## 18. Phased Implementation Roadmap

| Phase | Objectives | Expected Deliverables | Relevant Files | Dependencies | Key Risks | Testing Requirements | Completion Criteria | Classification |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :---: |
| **Phase 1: Prep & Cleanup** | Stabilize baseline before adding 3D | Rebuild `dist/` after reconciling `index.html`; remove unused form/zod deps; add `.gitattributes` + Prettier pass; convert PNG screenshots → WebP; add `server` `"test"` script; set `IP_HASH_SECRET` in `server/.env`; split `Home.jsx` into clean act components; remove `filter: blur(6px)` | `package.json`, `server/package.json`, `index.html`, `.env`, `Home.jsx`, `photos/project-img/*`, `ScrollEffects.jsx` | None | Accidental deletion of README-linked `assets/skills/*` | `eslint .`, `prettier --check`, `node --test`, `vite build` | Clean build, 0 Prettier warnings, WebP images ready, `Home.jsx` modularized | **Critical** |
| **Phase 2: 3D Greybox Environment** | Prove framing, camera motion, and Lenis sync with zero fancy shaders | Lazy `PortfolioCanvas`, `SceneErrorBoundary`, `SceneCapabilities`, `ScrollStore`, untextured clay/box greybox for Acts 00, 02, and 04 | `src/components/scene/*`, `LenisContext.jsx`, `vite.config.mjs` | Phase 1; install `three`, R3F v8, Drei v9 | React 18/R3F version mismatch; canvas covering HTML pointer events | Verify route changes mount/unmount cleanly with zero console/WebGL errors | Smooth 1-canvas greybox on `/` with working nav, links, and `⌘K` | **Critical** |
| **Phase 3: Materials, Textures & Lighting** | Establish premium dark industrial look | Procedural `<Environment frames={1}>` Lightformers, anodized metal/matte obsidian materials, GLSL `GridFloorShader`, WebP portrait/project textures | `EnvironmentRig.jsx`, `GridFloorShader.jsx`, `IdentityCore.jsx`, `StackExplosion.jsx` | Phase 2 | Overdraw from glass transparency; harsh banding in dark gradients | Visual inspection across dark/high-gamma displays; check `gl.info.render` draw calls | Cohesive `#0a0a0a`/`#EAE4D5`/`#E8470A` studio look with zero `.hdr` downloads | **Critical** |
| **Phase 4: Camera & Scroll Storytelling** | Choreograph seamless multi-act transitions | Ref-driven `CameraRig` damping across Hero → Archive → Exploded Stack → Philosophy → Contact Horizon; subtle pointer parallax; tab-click camera jump | `CameraRig.jsx`, `ScrollStore.js`, `Home.jsx` acts | Phase 3 | Scroll jitter at section seams; Lenis/browser resize desync | Test mouse wheel, trackpad, scrollbar drag, tab jumps, browser back/forward | Seamless damped camera flow; zero React re-renders per scroll frame | **Critical** |
| **Phase 5: Content & API Integration** | Bind live CMS data dynamically into 3D scenes | Dynamic `profile.avatarUrl`, `projects[]` textures (with `ProjectPlaceholder` Canvas fallback if broken), `architectureFlow[]` optional `/skills` 3D diagram, optional `/activity` `InstancedMesh` skyline | `ProjectPlinths.jsx`, `ArchitectureScene.jsx`, `usePortfolioData.js` | Phase 4 | CORS errors on Cloudinary textures inside WebGL (`crossOrigin = "anonymous"`) | Test with live API **and** offline static snapshot fallback | Both live CMS edits & offline fallback reflect cleanly with zero tainted-canvas errors | **Critical** *(Skills/Activity 3D: Optional)* |
| **Phase 6: Mobile & Responsive Optimization** | Guarantee fast, battery-safe mobile UX | `SceneCapabilities` tiering (`low`/`static` on phones & `saveData`), DPR cap, touch-friendly HTML fallbacks, tablet portrait framing | `SceneCapabilities.js`, `PortfolioCanvas.jsx`, responsive acts | Phase 5 | iOS Safari WebGL memory kill; sticky scroll overflow | Real Android mid-range + iOS Safari testing at `375px`, `390px`, `768px`, `1024px` | Smooth native touch scrolling; zero crashes or horizontal overflow | **Critical** |
| **Phase 7: Accessibility & Fallbacks** | Ensure 100% parity without WebGL or motion | `StaticStageFallback`, `prefers-reduced-motion` instant freeze, `webglcontextlost` recovery, keyboard focus audit, contrast lift on muted mono labels | `SceneErrorBoundary.jsx`, `StaticStageFallback.jsx`, `src/index.css` | Phase 5 | Text contrast over glowing 3D accents | Simulate WebGL disabled, `prefers-reduced-motion`, keyboard-only Tab flow, NVDA/VoiceOver spot check | Complete portfolio usable with WebGL off & reduced motion on | **Critical** |
| **Phase 8: Performance Optimization** | Meet bundle & runtime budgets | `vendor-3d` chunk isolation, `sw.js` `globIgnores` tuning, `PerformanceMonitor` auto-DPR, dispose audit across route transitions, remove unused objects | `vite.config.mjs`, `PortfolioCanvas.jsx`, scene disposal hooks | Phases 6–7 | Three.js accidentally leaking into main chunk or SW precache | Inspect `rollup-plugin-visualizer`, Chrome DevTools Performance trace, `gl.info.memory` leak check after 10 route toggles, Lighthouse | Initial non-3D JS unchanged (`~195 kB gz`), zero GPU memory leak across navigations, smooth desktop/mobile CWV | **Critical** |
| **Phase 9: Visual QA & Polish** | Final creative sign-off | Cross-browser visual audit (Chrome, Firefox, Edge, Safari), subtle micro-tuning of light angles/easing/fog, optional desktop-only post-processing trial (discard if costly), Playwright smoke tests | Full app + e2e smoke tests | Phase 8 | Last-minute regression in Admin CMS, Resume print, or PWA install | Verify all 14 routes, Resume PDF print, Contact send, Admin CRUD, offline reload | Production sign-off with documented Lighthouse/CWV metrics | **Critical** *(Post-processing trial: Optional / Likely Unnecessary)* |

*Potentially Unnecessary (Defer unless clearly justified):* Custom Blender `.glb` characters/rooms, Draco/KTX2 WASM pipelines, physics engines (`rapier`/`cannon`), multi-pass post-processing (DOF/SSAO/Chromatic Aberration), 3D wrapping around `/admin`, `/blog`, `/resume`, or `/certificates`, and replacing Framer Motion with GSAP across non-3D pages.

---

## 19. Critical Risks and Potential Breaking Changes

1. **R3F v9 / Drei v10 Peer Conflict (High Likelihood if Unchecked):** Installing latest `@react-three/fiber` without pinning `^8.x` will fail/break against `react@18.3.1`.
2. **Cloudinary CORS Tainted WebGL Textures (High Likelihood):** Loading remote `res.cloudinary.com` project screenshots as Three.js textures fails silently or renders black unless `crossOrigin = "anonymous"` and proper CORS headers are verified (and graceful fallback to bundled WebP / `ProjectPlaceholder` canvas texture exists).
3. **PWA Precache Bloat / Stale SW (High Impact):** `vite.config.mjs` matches `**/*.{js,css,html,png,svg,jpg,jpeg,webp,woff2,webmanifest}` automatically. Large textures or 3D bundles will bloat offline precaches or exceed `maximumFileSizeToCacheInBytes: 3 MB`.
4. **CSP Violations in Production Only (High Impact):** `public/_headers` blocks `'wasm-unsafe-eval'` and `worker-src blob:` — Draco/KTX2/Basis decoders would pass on local `vite dev` and break immediately on Netlify!
5. **Safari / iOS WebGL Context Limit & Memory Kills (High Impact):** Mounting multiple concurrent `<Canvas>` elements or high-DPR framebuffers with `backdrop-filter` blur overlays kills iOS Safari tabs.
6. **Scroll Jacking / `sticky` Regressions:** Mixing GSAP `ScrollTrigger` + `Lenis` + React Router instant scroll-to-top + Framer Motion `useScroll` creates desynced transforms and broken anchor links (`#selected-work`).
7. **Text Contrast & Readability Loss:** Bright glowing `#E8470A` 3D geometry drifting behind `#EAE4D5` prose breaks WCAG contrast and exhausts recruiters.
8. **Admin CMS / Print Regressions:** Accidentally mounting `<Canvas>` outside `!isAdminRoute` or omitting `.no-print` breaks CMS performance and `/resume` PDF printing.
9. **Stale `dist/` Deployment Risk:** Deploying pre-existing `dist/` rather than rebuilding from reconciled `index.html` ships outdated SEO/OG metadata.
10. **Zero Frontend Automated Tests:** Refactoring `Home.jsx` (1,006 lines) for 3D without smoke checks risks silently breaking modals, filters, or mobile drawer focus traps.

---

## 20. Final Recommendations

1. **Adopt the Hybrid R3F v8 Architecture — NOT a Full-Canvas Rewrite.** Preserve 100% of the backend, Admin CMS, PWA, SEO schema, Command Palette, Dev Log, Activity dashboard, and readable HTML pages. Put 3D craft where it multiplies brand perception: **Hero Identity Core, Exploded 3-Tier Stack, Optional Flagship Project Plinths, Optional `/skills` Architecture Conduits, and Calm Contact Horizon**.
2. **Stay Procedural First.** Take the exact performance lesson from `abs-sport-gym.fr`: procedural geometry + Drei `<Environment frames={1}>` Lightformers + optimized WebP screen textures. Zero `.glb`, zero `.hdr`, zero Draco/KTX2 WASM, zero CSP widening needed for v1.
3. **Clean Before Building 3D.** Complete Phase 1 first — reconcile `index.html` vs `dist/index.html`, remove unused `react-hook-form`/`@hookform/resolvers`/`zod`, duplicate `.env` keys, add `IP_HASH_SECRET`, normalize line endings (`.gitattributes`), remove `filter: blur(6px)` in `Home.jsx`, convert project screenshots to WebP, and split `Home.jsx` into clean components.
4. **Enforce Strict Non-Negotiables:**
   - Lazy-load `vendor-3d` so non-3D routes pay **0 kB** of Three.js.
   - Keep **zero React `setState` inside `useFrame`**.
   - Provide **full HTML/CSS fallbacks** for no-WebGL, `webglcontextlost`, `prefers-reduced-motion`, and low-power mobile devices.
   - Keep **100% of SEO headings, links, and Resume content in native semantic DOM**.
5. **Re-Verify Live Visuals Before Phase 2.** Once ready, run a quick live visual capture of `NARESH.DEV` and the four reference sites (plus check MongoDB Atlas, Cloudinary CORS headers, `GITHUB_TOKEN` GraphQL status, and `npm audit`) so Phase 2 greybox proportions and lighting angles lock onto verified screenshots.

---

## Mandatory Final Audit Confirmations

1. **Was the repository left unchanged?**  
   **YES.** No existing source files, configuration files, `package.json`, `package-lock.json`, database schemas, API routes, `.env` files, assets, Git branch, commits, or pre-existing `dist/` files were modified, deleted, renamed, or reformatted. The only new file written inside the repository is this report: `NARESH_3D_PORTFOLIO_AUDIT_REPORT.md`. *(The verification production build was written externally to the conversation scratch folder outside the repository.)*

2. **Was the complete project inspected?**  
   **YES (all source architecture, configs, models, routes, services, pages, hooks, contexts, utilities, PWA worker, static data, workflows, and doc headers).** Representative admin manager headers/patterns and line counts were inspected across all 10 `src/components/admin/` files; all 12 backend route files, 12 model files, core services, middlewares, utils, and Zod validators were audited. *(Minor caveat: lines 251–1,076 of `server/src/services/githubService.js`, lines 121–651 of `server/src/scripts/testPhase7.mjs`, and middle bodies of some repetitive Admin CRUD manager JSX forms were skimmed via targeted searches/exports rather than line-by-line reads.)*

3. **Which areas could not be inspected?**  
   - **Live running app & visual screenshots (desktop/mobile):** Browser subagent inspection was canceled by the user, so no screenshots, live console logs, FPS traces, or Lighthouse scores were captured.
   - **Live 4 reference websites in a browser:** Only public web-search metadata, Awwwards listings, and creator technical write-ups were inspected.
   - **Live external services & secrets:** `.env` and `server/.env` **values** were intentionally not read or printed (only key names were listed to spot missing `IP_HASH_SECRET` and duplicate EmailJS keys). Live MongoDB Atlas, Cloudinary, EmailJS, GitHub API/GraphQL scope, Render, and Netlify production headers were not probed (sandbox has no network).
   - **Security vulnerability scan (`npm audit`):** Unavailable offline in sandbox.

4. **Which tests and commands were actually executed?**  
   - Repository file inventory (`Get-ChildItem`) — succeeded (`0`).
   - `git status -s -b; git log -n 10 --oneline` — succeeded (`0`); branch `3Dwork` @ `7618432`.
   - Frontend dependency import scan, asset reference/SHA-256 duplicate hash check, responsive breakpoint count, lockfile version extraction, `.env` key-name-only check, line-ending check, `dist/` size measurement, `index.html` vs `dist/index.html` comparison — all succeeded (`0`).
   - `npm run lint` (`eslint .`) — **PASS (Exit 0, 0 errors/warnings)**.
   - `npm run format` (`prettier --check "src/**/*.{js,jsx,css}"`) — **FAIL (Exit 1, 59 files flagged)**.
   - `node --test server/src/scripts/testPhase7.mjs` — **PASS (Exit 0, 6/6 tests passed)**.
   - `npx vite build --outDir <conversation-scratch>/dist-audit` — **PASS (Exit 0, `2,355` modules + SW `92` modules, `83` precached entries / `2,304.37 KiB`)**.

5. **Most Important Findings:**  
   - Strong full-stack MERN + Admin CMS + PWA codebase with clean static fallback — **no backend rewrite needed**.
   - **React 18.3.1 pins R3F to v8 + Drei v9** (v9/v10 require React 19).
   - **`dist/index.html` is stale** relative to root `index.html`.
   - **3.2 MB of PNG/JPG images (zero WebP/AVIF)**, duplicate images across `assets/skills/` & `photos/project-img/`, and **2.25 MiB PWA precache** require care before adding 3D assets.
   - **3 unused frontend dependencies** (`react-hook-form`, `@hookform/resolvers`, `zod` v4).
   - **`public/_headers` CSP** has no `'wasm-unsafe-eval'` or `worker-src` (favors procedural + WebP over Draco/KTX2).
   - **`Home.jsx` animates `filter: blur(6px)`** and is 1,006 lines — decompose and remove blur before overlaying WebGL.
   - **`IP_HASH_SECRET` missing in `server/.env`**, **duplicate EmailJS keys in `.env`**, and **59 Prettier-flagged files** (CRLF/LF drift).

6. **Recommended Transformation Strategy:**  
   Execute a **phased, hybrid single-canvas 3D transformation** using **Three.js + React Three Fiber v8 + selective Drei v9 + existing Lenis 1.3.17 + existing Framer Motion 12**, built primarily from **procedural architectural geometry, procedural `<Environment frames={1}>` Lightformers, subtle GLSL shaders, and optimized WebP textures** — lazy-loaded behind a dedicated `SceneErrorBoundary` with crisp HTML/CSS fallbacks for mobile low-tier, reduced-motion, and no-WebGL devices, leaving Admin CMS, Blog, Resume, Certificates, Activity tables, and the entire backend intact.
