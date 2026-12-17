# Project Status — Naresh_Portfolio

**Last Updated:** December 17, 2026  
**Active Version:** `v5.0` (`PRD4` — Bug Fixes, CMS Parity, Contact Inbox, Shareable Dev Log, Project Galleries, Counters & Live Status)  
**Documentation:** [PRD v1](./PRD.md) | [PRD v2 (`PRD2`)](./PRD2.md) | [PRD v3 (`PRD3`)](./PRD3.md) | [PRD v4 (`PRD4`)](./PRD4.md) | [More Projects Input](./moreProjects.md)

---

## 1. Current Project Status Summary

| Phase / Milestone | Status | Details |
| :--- | :--- | :--- |
| **Unrelated Files & Template Cleanup** | Done | Removed `Gallery`, `tmp_docs/`, `photos/cetificates/`, `public/certs/`, `public/logos/`, `public/gallery/`, unused template PNGs, `gsap`, `d3`, `emailjs-com`, and unused helper files. |
| **PRD2 (`v3.0–v3.2`) Editorial & Mobile Lenis** | Done | `#0a0a0a` / `#EAE4D5` / `#E8470A` editorial theme, `BootPreloader`, `ScrambleText`, `CustomCursor`, `Lenis` (`syncTouch: true` + `ResizeObserver`), pinned mobile+desktop `02 / STACK BREAKDOWN`, dedicated `/projects/:slug` Case Studies, zero-duplication tabs (`Architecture`, `About`, `Resume`), and 5 projects with screenshots. |
| **PRD3 Phase 1: Express + MongoDB + Cloudinary (`server/`)** | Done | Built modular Express API (`server/src/index.js`) with `helmet`, `cors`, `express-rate-limit`, `zod` validation, `verifyAdmin` JWT auth, `bcryptjs`, `multer@2.x` + `cloudinary` media/PDF upload pipeline, 8 Mongoose models, and `npm run seed` migration script (`server/src/scripts/seed.js`). |
| **PRD3 Phase 2: Dynamic Frontend Hooks (`@tanstack/react-query`)** | Done | Added `src/services/api.js`, `src/context/AuthContext.jsx`, and `src/hooks/usePortfolioData.js` with static snapshot fallback so public pages load instantaneously even when the backend is offline or cold-starting. Connected all public routes & Dev Log server-persisted reactions. |
| **PRD3 Phase 3: Protected `/admin` CMS Portal** | Done | Built code-split `/admin/login` and `/admin` dashboard with full CRUD + Cloudinary drag-and-drop (`react-dropzone`) for Projects, Certificates, Dev Log, Experience/Skills, and Profile/Resume PDF. |
| **`v4.1` Admin CMS Scroll Fix & Structured Dropdowns** | Done | Fixed `/admin` native scrolling by disabling Lenis on `/admin*` routes (`LenisProvider enabled={!isAdminRoute}` in `App.jsx` & `LenisContext.jsx`). Created `SelectOrCustom` (`src/components/admin/SelectOrCustom.jsx`) and upgraded Skill Orbs (`Category`, `Icon Preset`, project multi-toggle pills), Projects (`Badge`, `Category`, `Architecture`, clickable `Tech Stack`/`Filter Tags`, auto-incremented serial `order`), Certificates (`Category`, `Tag`), Experience (`Type`), and Dev Log (`Read Time`, tag pills). |
| **`v4.1` Cross-Tab Responsive Scroll & Spotlight Motion** | Done | Upgraded `ScrollEffects.jsx` (`ScrollReveal` blur-to-focus, `ScrollScaleStage` scroll-scrubbed depth/scale, `SpotlightCard` radial mouse spotlight + mobile tap feedback) and `ScrollProgressBar.jsx` (floating `%` HUD + Back-to-Top button). Applied across **Projects**, **Case Studies** (sticky reading progress bar), **Architecture** (pulsing rail dots), **Certificates**, **Resume**, **About** (pulsing timeline nodes), **Dev Log** (modal article scroll progress), and **Contact** for mobile, laptop, and desktop. |
| **`v4.2` Google Search Engine Optimization (SEO)** | Done | Migrated canonical domain across `index.html`, `public/robots.txt`, `public/sitemap.xml`, `src/data/profile.js`, and `PageMeta.jsx` to `https://nareshsanjeev.netlify.app/`. Fixed `/favicon.png`, upgraded `Person` & `WebSite` JSON-LD with resume details (`Bengaluru, India`, `AWS (EC2)`, `PVKK Institute of Technology`), added per-route canonical/OG/Twitter/robots management (`noindex` on `/admin*` and `404`), and injected dynamic `SoftwareApplication` + `SoftwareSourceCode` + `BreadcrumbList` JSON-LD schemas on individual project case studies. |
| **`v4.3` CMS Persistence, Cursor & Case-Study Audit Fixes** | Done | Fixed the root cause of newly added Skills/Career/Profile entries disappearing for 60s on refresh (`usePortfolioQuery` in `src/hooks/usePortfolioData.js` now sets `initialDataUpdatedAt: 0` + `refetchOnMount: "always"` so live MongoDB data loads immediately on every refresh). Added direct admin queries (`getProfile`, `getExperience`, `getEducation`, `getSkills`) + HTML-fallback guard + `formatApiError` in `src/services/api.js`, fixed `ProfileManager.jsx` state syncing via keyed form, preserved `features`/`learnings` on Project edits in `ProjectsManager.jsx`, and added pointer cursors (`cursor: pointer` / `cursor: not-allowed`) across all CMS buttons, tabs, selects, pills, and checkboxes in `src/index.css`. |
| **`v4.4` Production Audit, Security & Bundle Optimization** | Done | Applied `npm audit fix` (reduced vulnerabilities from 11 to 4; approved verified `esbuild@0.21.5` postinstall), added `vite.config.mjs` `manualChunks` (`vendor-react`, `vendor-motion`, `vendor-data`, `vendor-ux`; dropped entry chunk from `576.31 kB` to `60.05 kB`, largest chunk `164.89 kB`), lazy-loaded `CommandPalette` (`57.44 kB`), optimized `naresh-portrait.jpg` (`731 kB -> 121 kB`), `naresh-og.jpg` (`731 kB -> 121 kB`), and `favicon.png` (`866 kB -> 17.8 kB`), added `getSafeHref` XSS protocol allowlist (`src/utils/safeUrl.js`), cleared stale 401 tokens in `api.js`, hardened Netlify `public/_headers`, and enforced production `JWT_SECRET` + updated `CLIENT_ORIGINS` in `server/src/config/env.js`. |
| **`v5.0` (`PRD4`) Bug Fixes & Full-Stack Upgrades** | Done | Synced `ConnectMeet`, `HomeBuild Tracker`, and `Make My Marriage` URLs; applied `getSafeHref` across Spotlight & Quick View; added dynamic project category tabs & `useModalLock` Lenis pause; simplified mobile card wrappers & replaced random skill orb placement; added Contact MongoDB Inbox (`POST /api/contact` + Admin `InboxManager`), shareable `/blog/:slug` Dev Log pages with fenced code blocks & server-side `PostVote` deduplication, multi-image project galleries, lightweight view/download counters (`Analytics`), Live API Status Badge (`Footer` & `Skills`), and full Admin CMS CRUD parity (`ProjectsManager` features/learnings/gallery, `CertificatesManager` credentialUrl/published, `CareerManager` Experience/Education/Architecture CRUD, `ProfileManager` highlights/socials + Cloudinary cleanup). |
| **Environment Setup** | Ready for Run & Seed | Root `.env` and `server/.env` credentials are present. Run `cd server && npm install && npm run seed` before starting local API (`npm run dev`), and set `VITE_API_URL` on Netlify to your Render backend URL for production. |

---

## 2. How to Activate Live Database & Admin CMS Locally

1. **Backend (`server/`):**
   - Copy `server/.env.example` → `server/.env` and enter your real `MONGODB_URI`, `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `CLOUDINARY_*` keys.
   - Run database seed once: `cd server && npm run seed`
   - Start API server: `cd server && npm run dev` (runs on `http://localhost:5000`)
2. **Frontend (root):**
   - Copy `.env.example` → `.env` and set `VITE_API_URL=http://localhost:5000` (plus EmailJS keys).
   - Start frontend: `npm run dev`
   - Open `/admin` in the browser and sign in with your seeded admin credentials.

---

## 3. Pending User Inputs
1. **Real `.env` & `server/.env` Credentials:** Add your MongoDB Atlas, Cloudinary, JWT, and EmailJS credentials.
2. **Additional Project URLs (`docs/moreProjects.md`):** Once you add the Live/GitHub URLs for **ConnectMeet**, **HomeBuild Tracker**, and **Make My Marriage** (either via `/admin` after seeding or inside `docs/moreProjects.md`), they will appear live immediately.
