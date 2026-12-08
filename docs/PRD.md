# Product Requirements Document (PRD): Naresh Sanjeev Portfolio v2.0

**Document Version:** 1.0  
**Date:** December 8, 2026  
**Author:** Antigravity (Prepared for Sanjeevappa Gari Naresh)  
**Target Repository:** `Naresh_Portfolio` (`ashthetic-portfolio-final`)  
**Live Target:** `https://nareshsanjeeevportfolio.netlify.app/`

---

## 1. Executive Summary & Product Vision

### 1.1 Vision
Transform the existing basic React + Vite portfolio (`Naresh_Portfolio` v1) into a **high-impact, recruiter-ready, production-grade Full-Stack / MERN Developer Portfolio**. The rebuilt experience should communicate Naresh’s technical depth, real-world project architecture, and UI/UX craft within the first 10 seconds of landing—while maintaining fast load times, mobile polish, and zero broken or placeholder pages.

### 1.2 Why Rebuild / Enhance?
A full audit of the existing codebase revealed a solid creative foundation (Framer Motion, GSAP animations, dark aesthetic, custom orbital hero, floating skill orbs) held back by:
1. **Incomplete & Hidden Content:** Valuable assets (such as 9 certificates in `public/certs/` and additional project visuals in `public/` & `public/gallery/`) are not surfaced in the UI.
2. **Broken or Legacy Pages:** `Gallery.jsx` and `Blog.jsx` are routed in `App.jsx` but omitted from `Navbar.jsx`, contain mismatched component props (`MasonryGrid` receiving strings instead of `{ id, img, height }` objects), and `Blog.jsx` still contains unrelated template placeholder articles.
3. **Showcase Limitations:** `Projects.jsx` only displays 2 projects inside an auto-rotating `CardSwap` stack without manual navigation controls, filtering, or detailed case-study views.
4. **Styling & Code Fragmentation:** Duplicate stylesheets (`src/CSS/Skills.css` vs `src/pages/Skills.css`, `src/CSS/blog.css` vs `src/pages/blog.css`), conflicting `--accent` CSS variables across files, unused helper components (`SplitText`, `ScrollStack`), and unremoved temporary files (`tmp_docs/`).
5. **Data Inconsistencies:** Resume metrics vary across files (e.g., B.Tech CGPA `7.95` in `Resume.jsx` vs `7.5` in `tmp_docs/resume_text_dump.txt` vs `72%` in `About.jsx`).

---

## 2. Target Audience & Goals

| Persona | Primary Need | Success Action |
| :--- | :--- | :--- |
| **Tech Recruiter / HR** | Quickly verify stack (React, Redux Toolkit, Node, Express, MongoDB), experience, and contact info | Views hero & skills in <15s, previews/downloads Resume PDF, clicks Contact/LinkedIn |
| **Hiring Manager / Engineering Lead** | Evaluate code quality, system architecture, RBAC/JWT depth, and live deployments | Inspects Project Case Studies, checks live demos & GitHub repos, verifies certificates |
| **Client / Collaborator** | Gauge visual polish, responsiveness, and reliability | Navigates smoothly on mobile/desktop and submits an inquiry via Contact form |

### Success Metrics
- **Zero dead routes, broken layouts, or placeholder copy** across all pages.
- **100% responsive parity** across Desktop (`>=1024px`), Tablet (`768px–1023px`), and Mobile (`<=767px`).
- **Lighthouse Targets:** Performance `>=90`, Accessibility `>=95`, Best Practices `>=95`, SEO `>=95`.
- **Single Source of Truth:** All portfolio data (profile, projects, experience, skills, certificates, gallery) served from centralized typed/structured data modules.

---

## 3. Codebase Audit Summary (Current State -> Target State)

| Area | Current Implementation (`v1`) | Planned Action (`v2`) |
| :--- | :--- | :--- |
| **Routing** | `HashRouter` (`/#/projects`) despite Netlify `_redirects` SPA rule | **Rebuild:** Migrate to `BrowserRouter` for clean SEO-friendly URLs (`/projects`) with `ScrollToTop` on route change and route-level `React.lazy` code splitting |
| **Design Tokens** | Multiple `:root` overrides (`--accent` is `#7c3aed`, `#004c99`, `#007bff`, `#00b4ff` depending on CSS file) | **Rebuild:** Unified design token system in a single global CSS layer (consistent primary cyan/electric-blue accent, surface hierarchy, typography scale) |
| **CSS Architecture** | Mixed `src/CSS/`, `src/pages/*.css`, and inline styles; duplicate `Skills.css` & `blog.css` | **Remodify:** Consolidate styling (adopt Tailwind CSS or clean modular CSS without duplicates) |
| **Home Page** | Hero + `CurvedLoop` + `BlurText` + pills + info cards + social links; mobile photo offset issues | **Enhance:** Fix layout geometry, add primary CTAs, availability badge, quick stats, and a "Featured Projects" preview section |
| **Projects Page** | 2 projects in auto-swapping `CardSwap` (no manual controls, no detail view) | **Rebuild:** Filterable Project Grid + Interactive Case-Study Modal/Drawer + optional Showcase Stack mode with manual Prev/Next controls |
| **Skills Page** | 14 floating orbs + 2-row static table; heavy mobile CSS overrides (`!important`) | **Enhance:** Responsive interactive Skill Matrix + clean physics/floating playground + click-to-highlight related projects |
| **Certificates** | 8 certs (`tech`: 6, `other`: 2); 9 extra certs in `public/certs/` unused | **Enhance:** Surface all verified certs with category filters, search, issuer badges, and Prev/Next lightbox navigation |
| **About & Experience** | Bio text + 3 Education cards; internship missing from About page | **Enhance:** Add AlterSquare Full-Stack Internship & career timeline alongside Education |
| **Resume Page** | Static JSX + `<iframe>` PDF embed (broken on many mobile browsers) | **Enhance:** Reconcile data, add mobile-friendly "Open PDF" + "Download CV" actions, print-ready layout, and copy-contact buttons |
| **Gallery Page** | Routed in `App.jsx`, hidden from Navbar; passes string paths to `MasonryGrid` (expects objects) | **Rebuild:** Fix `MasonryGrid` data adapter, wire lightbox zoom properly, and re-integrate cleanly |
| **Blog Page** | Routed in `App.jsx`, hidden from Navbar; contains unrelated template posts & `kd_blog_*` storage | **Rebuild:** Replace with **Engineering Notes / Dev Log** featuring authentic MERN/React articles (or remove until authored) |
| **Contact Page** | EmailJS form + floating icons; fails silently if `.env` keys missing | **Enhance:** Add inline validation, loading spinner, toast notifications, copy-email button, and `mailto:` fallback |
| **SEO & Static Files** | `public/_headers` references `/robots.txt` which doesn't exist; `sitemap.xml` only lists `/` | **Enhance:** Add `public/robots.txt`, expand `sitemap.xml` for all routes, add OpenGraph/Twitter meta tags & per-page `<title>` |
| **Dependencies** | Unused `d3`, redundant `emailjs-com` alongside `@emailjs/browser`, `lenis` commented out | **Clean Up & Upgrade:** Remove unused packages, properly wire `lenis` (if kept), and add focused UX/tooling packages |

---

## 4. Detailed Feature Requirements

### 4.1 Architecture & Data Layer (Foundation Rebuild)
- **Centralized Data Store (`src/data/`):**
  - `profile.js` — Name, title, tagline, location, availability status, email, phone, social URLs, resume URL.
  - `experience.js` — Internship (AlterSquare), career timeline (2024–2026), education (B.Tech, Diploma, SSC).
  - `projects.js` — Full metadata: `id`, `title`, `category` (`MERN`, `Frontend`, `Python/Django`, `AI/Academic`), `summary`, `problem`, `solution`, `architectureHighlights`, `techStack`, `role`, `featured`, `screenshots[]`, `liveUrl`, `repoUrl`.
  - `skills.js` — Categorized skills with icons, proficiency/focus level, and linked project IDs.
  - `certificates.js` — Unified registry combining `public/certificates/` and `public/certs/` with category tags (`Full-Stack`, `Cloud & Data`, `Internships & Hackathons`, `Core Engineering`).
  - `gallery.js` — Properly structured items (`{ id, category, caption, photos: [{ src, alt, width, height }] }`).
  - `posts.js` — Authentic technical articles written in Markdown/structured sections.

---

### 4.2 Global Navigation, Shell & New UX Features
1. **Upgraded Navbar (`src/components/layout/Navbar.jsx`):**
   - Brand badge (`p_logo.png`), name, and an optional subtle **"Open to Work"** status pill.
   - Clean, responsive navigation links with animated active indicator (`layoutId="nav-pill"`).
   - **Command Palette Trigger (`⌘K` / `Ctrl+K`):** Button in the navbar + global keyboard shortcut.
   - Accessible mobile drawer with `Escape` key support, backdrop click to close, and automatic close on route change.
2. **Command Palette (NEW FEATURE):**
   - Instant fuzzy-search modal triggered by `Ctrl+K` / `⌘K` or navbar button.
   - Actions include: Jump to any page, Open any project's Live Demo or GitHub, Copy Email / Phone, Download Resume, Toggle Theme (if enabled).
3. **Toast Notification System (NEW FEATURE):**
   - Non-intrusive notifications for "Email copied to clipboard", "Message sent!", "EmailJS not configured — opening mail app", and "Downloading Resume".
4. **Global Footer (ENHANCE):**
   - Multi-column or compact structured footer with quick route links, social links, tech stack attribution, and dynamic copyright year.
5. **Custom 404 Page (`NotFound.jsx` — ENHANCE):**
   - Styled dark-theme 404 screen with a quick "Back to Home" CTA and Command Palette hint.

---

### 4.3 Page-by-Page Requirements

#### A. Home Page (`/`) — *Enhance*
- **Hero Section:**
  - Keep the signature `CurvedLoop` orbiting tech-icon visual paired with `NareshPhoto.jpg`, fixing the desktop-only `right: 80px` CSS offset so centering works reliably across all viewports.
  - Character/word reveal (`BlurText` / `SplitText`) for `"Naresh Sanjeev"` with clear role subtitle (`MERN Stack Developer | Full-Stack Engineer`).
  - **Primary Action Bar (NEW):** `"View Projects"` button, `"Download Resume"` button, and `"Let's Talk"` CTA.
  - Interactive profession pills + quick info cards (Location, Core Stack, Availability/Email with one-click copy).
- **Below-the-Fold Preview Sections (NEW):**
  - **Quick Impact Strip:** Key highlights (e.g., *Full-Stack Intern @ AlterSquare*, *MERN & RBAC Specialist*, *Hackathon / Webathon Winner*).
  - **Featured Projects Preview:** Top 2–3 flagship projects with a `"View All Projects →"` link.
  - **Core Tech Snapshot & Connect Banner.**

#### B. Projects Page (`/projects`) — *Rebuild*
- **Filter & Search Bar (NEW):** Filter pills (`All`, `MERN Full-Stack`, `Frontend / React`, `Python / Django`, `AI & Academic`) + keyword search.
- **View Mode Toggle (ENHANCE):**
  - **Grid View (Default):** Responsive card grid showing thumbnail, title, concise description, top tech badges, `Live Demo`, `GitHub`, and `Case Study` buttons.
  - **Interactive Spotlight View:** Upgraded `CardSwap` with **manual Prev / Next / Pause controls** and indicator dots (solving the current 4.2s wait-only UX).
- **Project Case-Study Modal / Drawer (NEW):**
  - Clicking a project opens a detailed modal with: multi-image gallery/carousel, Problem Statement, Key Features implemented (e.g., RBAC roles, JWT auth, RTK Query caching, pagination), Tech Stack breakdown, and Live/Code links.
- **Expanded Project Catalog:**
  - Feature existing flagship apps (**Inventory & Order Management System**, **E-Tech E-Learning Platform**) plus documented apps found in `public/` & `public/gallery/` (e.g., **MCA Study Hub**, **Smart EV Station Locator**, **Smart Canteen Menu System**, **DocuChat**, **ISL**, **ProfileX**—pending user confirmation of live/GitHub URLs).

#### C. Skills Page (`/skills`) — *Enhance*
- **Interactive Skill Playground (ENHANCE):**
  - Fix stage sizing & collision placement on window resize; ensure smooth 60fps floating motion and clear readability on mobile (clean responsive pill/orb grid without tiny `5px` text).
- **Categorized Skill Matrix + Project Cross-Linking (NEW):**
  - Organized categories: *Languages*, *Frontend & State*, *Backend & APIs*, *Database & Auth*, *Tools & Workflow*.
  - Clicking/hovering a skill highlights a badge showing **"Used in X projects"** or links directly to filtered projects.

#### D. Certificates Page (`/certificates`) — *Enhance*
- **Expanded & Unified Catalog:** Integrate certificates from both `public/certificates/` and `public/certs/` (including *AWS Solutions Architecture*, *Cisco Data Analytics*, *Salesforce Internship*, *APSCHE Frontend*, *PowerBI Workshop*, *NCC*, *Webathon 2nd Prize*, *Coding Challenge 2nd Prize*).
- **Filter Tabs + Search (NEW):** `All`, `Internships & Training`, `Web & Full-Stack`, `Cloud, Data & AI`, `Achievements & Others`.
- **Upgraded Lightbox Modal (ENHANCE):** Add certificate title, issuer, year, **Previous / Next** navigation arrows, keyboard `Esc` / `←` / `→` support, and image `object-fit: contain` consistency.

#### E. About & Experience Page (`/about`) — *Enhance*
- **Narrative & Engineering Focus:** Polished bio highlighting React, Redux Toolkit, Node.js, Express, MongoDB, JWT, and RBAC.
- **Experience & Education Timeline (NEW / ENHANCE):**
  - Dedicated **Experience** section featuring the **AlterSquare Full-Stack Developer Internship (Jan–May 2025)** with bulleted impact.
  - **Education** timeline cards (B.Tech, Diploma, SSC) using consistent iconography and verified scores.
  - **Core Values / Focus Areas:** Clean 3-card strip (Clean Architecture, Role-Based Security, Responsive UX).

#### F. Resume Page (`/resume`) — *Enhance*
- **Data Consistency:** Single source of truth pulled from `src/data/profile.js` & `src/data/experience.js` (reconciling CGPA/percentage).
- **Interactive Actions (NEW):**
  - Top action bar: **Download PDF**, **Open PDF in New Tab** (critical for mobile devices where `<iframe>` PDF rendering fails), **Print Resume** (`window.print()` with `@media print` CSS), and **Copy Email**.
- **Structured Interactive CV:** Clean scannable sections for Summary, Internship, Projects (with live links), Skills, and Education, followed by the desktop PDF preview with mobile fallback card.

#### G. Contact Page (`/contact`) — *Enhance*
- **Two-Column Layout (Desktop):**
  - Left: Direct contact info cards (Email with copy button, Phone/WhatsApp, Location, Availability) + Social links.
  - Right: Contact form with inline validation, loading spinner during EmailJS send, disabled submit state while sending, honeypot field for basic spam prevention, and `mailto:` fallback if EmailJS environment variables are missing.

#### H. Gallery Page (`/gallery`) — *Rebuild*
- **Fix Broken `MasonryGrid` Integration:**
  - Map gallery photo objects cleanly to `MasonryGrid` (`{ id, img, height, caption, postIndex }`) and add a responsive grid fallback for single-photo cards.
  - Wire clicking any masonry photo to open the **Lightbox Zoom Overlay** (with Prev/Next arrows and keyboard navigation) instead of `window.open(item.url)` opening `undefined`.
- **Categorized Collections:** `Achievements & Events`, `Project Snapshots`, `NCC & Campus`, `Travel & Life`.

#### I. Blog / Engineering Notes Page (`/blog`) — *Rebuild (or Phase 2)*
- **Remove Legacy Placeholder Content:** Eliminate unrelated posts (`"mammogram cancer detection"`, `"codes and dances"`) and `kd_blog_*` localStorage keys.
- **Rebuild as "Dev Log / Engineering Notes":**
  - Authentic posts authored around Naresh's actual stack (e.g., *Building Role-Based Access Control (RBAC) in MERN Apps*, *RTK Query vs Axios + Thunks: Lessons from an Inventory System*, *My AlterSquare Internship Experience*).
  - Includes reading time estimate, topic tags, full article reader modal/view, and persistent reactions (`naresh_blog_votes`).

---

## 5. Package & Dependency Plan

### 5.1 Current Packages Review
| Package | Status | Notes |
| :--- | :--- | :--- |
| `react`, `react-dom`, `react-router-dom` | **Keep** | Core framework & routing (switch to `BrowserRouter`) |
| `framer-motion` | **Keep** | Primary UI & route/modal animations |
| `gsap`, `@gsap/react` | **Keep** | Used by `CardSwap`, `MasonryGrid`, `SplitText` |
| `lenis` | **Keep & Wire** | Currently installed & commented out in `ScrollStack.jsx`; wire cleanly for smooth scroll |
| `lucide-react`, `react-icons` | **Keep** | Crisp UI & brand/tech icons |
| `@emailjs/browser` | **Keep** | Active contact form delivery |
| `emailjs-com` | **Remove** | Legacy duplicate of `@emailjs/browser` |
| `d3` | **Remove (unless building D3 skill graph)** | Currently unused; removing reduces bundle/dependency weight |

### 5.2 Recommended New Packages
| Package | Category | Purpose | Priority |
| :--- | :--- | :--- | :--- |
| `tailwindcss` + `@tailwindcss/vite` | Styling | Rapid, consistent responsive design system & eliminates duplicate/conflicting CSS files (note: Tailwind utility classes like `flex items-center gap-1.5` and `text-5xl text-cyan-400` already appear in `Home.jsx` and `Skills.jsx` without Tailwind installed!) | **High (Recommended)** |
| `cmdk` | UX / Navigation | Accessible, fast `Ctrl+K` / `⌘K` Command Palette | **High** |
| `sonner` | UX / Feedback | Lightweight, polished toast notifications (Copy email, Contact status, Download feedback) | **High** |
| `react-helmet-async` (or lightweight custom `<PageMeta>` hook) | SEO | Dynamic `<title>` and meta descriptions per route (note: in React 18, `react-helmet-async` or a zero-dep `useEffect` meta helper works cleanly without peer-dep friction) | **Medium** |
| `eslint` + `eslint-plugin-react` + `prettier` (`devDependencies`) | Code Quality | Enforce consistent formatting, catch unused imports/vars, and ensure hook safety | **High** |

> [!NOTE]
> An important discovery from reading the existing files: [Home.jsx](file:///c:/git_clones/Naresh_Portfolio/src/pages/Home.jsx#L165) and [Skills.jsx](file:///c:/git_clones/Naresh_Portfolio/src/pages/Skills.jsx#L129-L131) already contain Tailwind utility classes (`text-5xl`, `text-cyan-400`, `flex items-center gap-1.5`), even though `tailwindcss` is **not** installed in [package.json](file:///c:/git_clones/Naresh_Portfolio/package.json). Installing Tailwind CSS v4 (`tailwindcss` + `@tailwindcss/vite`) will immediately make those utilities functional and unify all page styling.

---

## 6. Non-Functional Requirements

1. **Performance:**
   - Lazy-load non-home route components (`React.lazy` + `Suspense` fallback).
   - Add `loading="lazy"` and explicit aspect ratios on gallery, project, and certificate images to prevent layout shift (CLS).
   - Optimize oversized assets (several PNGs/JPGs in `public/gallery/` and `public/certificates/` are `1MB–2MB`; compress or convert to WebP where appropriate).
2. **Accessibility (a11y):**
   - Semantic HTML landmarks (`<header>`, `<nav>`, `<main>`, `<footer>`).
   - Proper `aria-label` on icon-only buttons, keyboard navigation (`Tab`, `Enter`, `Escape`, arrow keys in modals), and `prefers-reduced-motion` support.
3. **SEO & Deployment:**
   - Add `public/robots.txt`.
   - Update `public/sitemap.xml` with all active routes.
   - Ensure `.env.example` documents `VITE_EMAILJS_SERVICE_ID`, `VITE_EMAILJS_TEMPLATE_ID`, and `VITE_EMAILJS_PUBLIC_KEY`.
   - Clean up `tmp_docs/` (archive outside repo or exclude from deploy) so raw HTML/dump artifacts aren't sitting in the project root.

---

## 7. Phased Implementation Roadmap

### Phase 1 — Foundation, Cleanup & Design System
- Remove duplicate CSS (`src/pages/Skills.css`, `src/pages/blog.css` vs `src/CSS/`) and unused packages (`d3`, `emailjs-com`).
- Install & configure Tailwind CSS (`tailwindcss`, `@tailwindcss/vite`), `cmdk`, `sonner`, and ESLint/Prettier.
- Create `src/data/` modules and reconcile all resume/profile metrics.
- Switch to `BrowserRouter`, add `React.lazy` route splitting, `ScrollToTop`, `ErrorBoundary`, and `robots.txt`.

### Phase 2 — Core Portfolio Rebuild & Enhancements
- Rebuild `Navbar` + `Footer` + `CommandPalette`.
- Enhance `Home` (fix photo ring layout, add CTAs, impact strip, featured projects preview).
- Rebuild `Projects` (filterable grid + case-study modal + upgraded `CardSwap` with manual controls).
- Enhance `About` (add AlterSquare internship & career timeline), `Skills` (clean responsive grid + project cross-links), `Certificates` (integrate `public/certs/` + Prev/Next lightbox), `Resume` (mobile PDF fallback + print styles), and `Contact` (validation, toasts, `mailto:` fallback).

### Phase 3 — Secondary Pages & Polish
- Rebuild `Gallery` (fix `MasonryGrid` data mapping + click-to-zoom lightbox).
- Rebuild `Blog` as authentic **Engineering Notes / Dev Log** (or hide cleanly if deferred).
- Add Lenis smooth scrolling, `prefers-reduced-motion` guards, and image optimization.

### Phase 4 — Verification & QA
- Run `npm run build` and verify zero build/lint errors.
- Test every route, modal, filter, Command Palette shortcut, mobile breakpoint (`375px`, `768px`, `1280px`), and EmailJS fallback in the browser.

---

## 8. Decisions Needed Before Implementation

Before starting Phase 1, please confirm these 4 quick details:
1. **Navbar Scope:** Should **Gallery** and **Blog (Dev Log)** be included in the main Navbar, placed inside a "More" dropdown / About page, or should **Blog** be deferred until you have real articles ready?
2. **Project Catalog:** Besides *Inventory & Order Management System* and *E-Tech*, which of the other projects found in `public/` & `public/gallery/` (*MCA Study Hub*, *Smart EV Station Locator*, *Smart Canteen Menu System*, *DocuChat*, *ISL*, *ProfileX*) should be featured on the Projects page (and do you have their GitHub/Live links)?
3. **Academic Score Accuracy:** `Resume.jsx` lists B.Tech CGPA as `7.95`, `tmp_docs/resume_text_dump.txt` lists `7.5`, and `About.jsx` lists `72%`. Which exact figure should be used everywhere?
4. **Styling Approach:** Are you happy moving forward with **Tailwind CSS v4** (alongside custom CSS for complex animations like `CurvedLoop`/`CardSwap`), and adding **`cmdk`** + **`sonner`**?
