# Product Requirements Document v2 (`PRD2`): Creative Editorial & Motion Overhaul

**Document Version:** 2.0 (`PRD2`)  
**Date:** December 8, 2026  
**Prepared For:** Sanjeevappa Gari Naresh (`Naresh Sanjeev`)  
**Repository:** `Naresh_Portfolio`  
**Design Inspiration Reference:** `https://arnav26.vercel.app/` (Experimental Creative Frontend Portfolio)  
**Target Outcome:** Impress HR teams, engineering managers, and technical founders within seconds by pairing **editorial visual craft & Lenis scroll choreography** with **recruiter-friendly clarity**.

---

## 1. Strategic Shift: From Standard Dark Portfolio to Editorial Experience

### 1.1 Lessons from `https://arnav26.vercel.app/`
Exploring the live reference site (`https://arnav26.vercel.app/`) revealed why it immediately feels memorable compared to typical developer templates:
1. **Unmistakable Color Contrast & Restraint:** Deep matte obsidian (`#0a0a0a`), warm bone/cream display text (`#EAE4D5`), and a high-conviction vermilion orange-red accent (`#E8470A`)—plus discipline-coded secondary accents (indigo/violet for Backend, emerald for Tools).
2. **Editorial Display Typography + HUD Telemetry:** Ultra-tight condensed uppercase display headings (`Barlow Condensed`) paired with clean light body text (`Barlow`) and wide-tracked technical micro-labels (`00 / HERO`, `01 / PROJECTS`, `02 / STACK`, `03 / ABOUT`, `04 / CONTACT`).
3. **Scroll-Choreographed Storytelling (Lenis + Framer Motion):**
   - **Preloader Boot Sequence:** Kinetic scramble text + `000 → 100` progress bar that establishes engineering craft before the hero settles.
   - **Fixed-Hero Curtain Reveal:** The Hero stays pinned while the Projects section glides over it like a curtain.
   - **Pinned Stack Breakdown:** Scrolling locks the Stack section and smoothly steps through `01/03 Frontend`, `02/03 Backend`, and `03/03 Tools` with a live vertical progress rail and color-shifting geometric emblems.
   - **Scroll-Scrubbed Word Reveal:** Core engineering philosophy statement highlights word-by-word in sync with scroll progress.
4. **Dedicated Case Study Pages (`/projects/:slug`):** Full-page deep dives (`Problem`, `Architecture`, `Feature Walkthrough`, `Tech Breakdown`, `Key Learnings`, and `Next Project →` footer) rather than cramped cards.
5. **Micro-Interactions That Visitors *Feel*:** Custom dual-ring cursor halo (desktop only), character-scramble decode on Hero typography, subtle dot-matrix grid + corner reticles, and glowing hover rows (`↗`) in the Contact section.

### 1.2 Our Hybrid Advantage (Creativity + Recruiter Usability)
Purely experimental portfolios sometimes hide navigation, making HRs hunt for a Resume or Contact info. **PRD2 combines the reference's emotional/motion craft with 1-click recruiter usability**:
- **Keep & Elevate:** Minimal floating HUD header + `Ctrl+K` / `⌘K` Command Palette + instant **Resume PDF** & **Contact** access—so HRs are both *wowed* by the scroll experience and *never* blocked from finding CV/projects/links.
- **Gallery Removed:** As requested, the unrelated `Gallery` section (`src/pages/Gallery.jsx`, `MasonryGrid`, `public/gallery/`) has been removed. It can be re-introduced cleanly in a future phase only when your personal/project photos are provided.

---

## 2. Visual & Design System Overhaul

### 2.1 Color Palette Transition
| Token | Current (`v2.0`) | Target (`v3.0 / PRD2`) | Usage |
| :--- | :--- | :--- | :--- |
| `--bg-primary` | `#05070d` (Navy-black) | `#0a0a0a` (Matte Obsidian) | Page canvas |
| `--bg-surface` | `#0b101b` (Slate glass) | `#111111` / `rgba(255,255,255,0.03)` | Cards, framed previews |
| `--border-hairline` | `rgba(148,163,184,0.14)` | `rgba(255,255,255,0.08)` | Editorial dividers, spec tables |
| `--text-primary` | `#f1f5f9` (Cool white) | `#EAE4D5` (Warm Bone Cream) | Display titles & primary copy |
| `--text-muted` | `#94a3b8` | `rgba(234,228,213,0.58)` | Secondary text & captions |
| `--accent-primary` | `#06b6d4` (Cyan) | `#E8470A` (Vermilion Orange-Red) | Hero highlight, CTAs, reticles, active rails |
| `--accent-backend` | `#3b82f6` | `#6366F1` (Indigo) | Stack Breakdown `02 / Backend` |
| `--accent-tools` | `#10b981` | `#10B981` (Emerald) | Stack Breakdown `03 / Tools` |

*(Optional Consideration: Preserve a quick-switch accent or keep strict `#0a0a0a` + `#EAE4D5` + `#E8470A` editorial dark mode for maximum brand authority.)*

### 2.2 Typography System
- **Display Font:** `Barlow Condensed` (700, 900) — Uppercase, tight tracking (`-0.02em` to `-0.03em`), line-height `0.88`–`0.98` for Hero, section numbers, and project titles.
- **Body Font:** `Barlow` (300, 400, 500, 600) — Clean editorial readability for project narratives, case studies, and bio.
- **Telemetry / Code Font:** `JetBrains Mono` (400, 500) — Index markers (`00 / HERO`, `01`, `02`), coordinates, tech badges, and Dev Log inline code.

---

## 3. Smooth Scrolling, Motion & Package Plan

### 3.1 Package Changes
| Package | Action | Rationale |
| :--- | :--- | :--- |
| `lenis` (`^1.3.17`) | **Keep & Deepen Integration** | Build a dedicated `LenisContext` provider + `useLenis()` hook; sync with `framer-motion` scroll triggers, pause smooth-scroll automatically when modals/command palette are open, and disable cleanly under `prefers-reduced-motion`. |
| `framer-motion` | **Upgrade (`^10.12.6` → `^12.x`)** | Enables smoother React 18/19 `useScroll`, `useTransform`, `useSpring`, and `useInView` scroll-linked choreography for the curtain hero, pinned stack breakdown, and word-by-word scroll reveal. |
| `gsap` & `@gsap/react` | **Remove** | Previously used only by `CardSwap`, `SplitText`, and `MasonryGrid` (all removed). Removing `gsap` cuts bundle size and standardizes 100% of animations on `Framer Motion` + `Lenis` (matching the reference stack). |
| `tailwindcss` + `@tailwindcss/vite` (`v4`) | **Keep** | Unified utility styling across all pages and editorial grids. |
| `cmdk` & `sonner` | **Keep** | Powers the `Ctrl+K` / `⌘K` Command Palette and clipboard/form toast notifications. |
| `lucide-react` & `react-icons` | **Keep** | Vector icons for UI controls and technology badges. |
| `@emailjs/browser` | **Keep** | Contact form delivery with `mailto:` fallback. |
| `@fontsource/barlow-condensed`, `@fontsource/barlow`, `@fontsource/jetbrains-mono` *(Optional)* | **Evaluate / Add** | Self-hosts fonts directly in Vite bundle for zero layout shift / zero Google Fonts network dependency (or keep Google Fonts `<link>`). |

---

## 4. Features to Implement Next (Step-by-Step Scope)

### Feature 1: Boot Preloader & Scramble Typography (NEW)
- **Session-Aware Preloader:** Appears on initial portfolio entry (`sessionStorage` flag so internal route navigation is instant), showing brand marker (`NARESH.DEV`), scrambled status text, animated `#E8470A` progress bar (`000 → 100`), and a subtle `"Skip"` / auto-complete under `~1.0s` (so impatient recruiters are never delayed).
- **Scramble-Decode Text Component (`ScrambleText.jsx`):** Replaces basic fade-ins on the Hero name (`NARESH` / `SANJEEV`) and section headers with a crisp character-scramble decode effect on mount/view.

### Feature 2: Editorial HUD Shell & Dual-Ring Custom Cursor (NEW / ENHANCE)
- **Minimal Floating Top HUD Bar:**
  - Left: Orange dot + `NARESH.DEV` (home link) + availability status pill (`AVAILABLE FOR ROLES`).
  - Center/Right: Compact nav links (`Projects`, `Skills`, `Certificates`, `Resume`, `About`, `Dev Log`, `Contact`) + `Ctrl K` search button—collapsing cleanly into a full-screen editorial drawer on mobile.
- **Custom Dual-Ring Pointer (`CustomCursor.jsx`):**
  - Renders only on non-touch fine pointers (`@media (pointer: fine)`) and respects `prefers-reduced-motion`.
  - Inner crisp bone/white dot + outer spring-lagged `#E8470A` ring that expands/morphs when hovering interactive links, project cards, or buttons.

### Feature 3: Scroll-Driven Home Experience (`/`) (REBUILD)
Transform `/` into a cohesive 5-act editorial scroll journey:
1. **`00 / HERO` (Fixed-Hero Curtain Layer):**
   - Subtle dot-matrix grid + corner reticle brackets (`┌ ┐ └ ┘`) + rotated `00 / HERO` edge label + oversized outlined `2026` watermark.
   - Stacked condensed display name (`NARESH` in `#EAE4D5`, `SANJEEV` in `#E8470A`) with `ScrambleText`.
   - Crisp portrait badge + `CRAFTING INTERFACES THAT SCALE` editorial tagline + coordinate telemetry + immediate CTAs (`View Projects`, `Resume PDF`, `Let's Talk`) and bottom-right `SCROLL` indicator.
2. **`01 / SELECTED WORK` (Curtain Overlap Section):**
   - Slides over the fixed Hero as the user scrolls.
   - Displays numbered project blocks (`01`, `02`, plus upcoming projects once supplied by Naresh) with tech pills, live/GitHub quick links, framed preview visual, and `View Case Study →` routing to full editorial Case Study pages (`/projects/:slug`).
3. **`02 / STACK BREAKDOWN` (Pinned 3-Stage Scroll Section):**
   - Locks via sticky viewport container while scrolling steps through:
     - `01 — 03 Frontend | Interface Engineering` (`#E8470A` glow + geometric emblem)
     - `02 — 03 Backend | Systems & APIs` (`#6366F1` indigo glow + geometric emblem)
     - `03 — 03 Tools & Architecture | DX & Security` (`#10B981` emerald glow + geometric emblem)
   - Includes a live 3-segment vertical progress rail and links to `/skills` for the full interactive skill matrix.
4. **`03 / ENGINEERING PHILOSOPHY & IMPACT` (Scroll-Scrubbed Word Reveal):**
   - Oversized outlined `03` watermark + word-by-word scroll-scrubbed statement (e.g., *"I CARE ABOUT HOW INTERFACES FEEL AS MUCH AS HOW BACKENDS SCALE."*).
   - Quick impact metrics strip (`AlterSquare 5-Mo Intern`, `7.95 CGPA B.Tech`, `MERN & 4-Role RBAC`, `8 Verified Credentials`) + AlterSquare summary card linking to `/about` and `/resume`.
5. **`04 / LET'S BUILD SOMETHING THAT MATTERS` (Interactive Contact Section):**
   - Bold stacked heading + 4 full-width interactive contact rows (`01 Email`, `02 GitHub`, `03 LinkedIn`, `04 Resume PDF`) with `translateX` slide, vermilion glow, and diagonal `↗` reveal, plus link to `/contact` form.

### Feature 4: Full-Page Editorial Case Studies (`/projects/:slug`) (NEW)
- Upgrade project details from modal-only to dedicated, shareable URLs (e.g., `/projects/inventory-order-system`, `/projects/e-tech-platform`, plus every new project Naresh provides):
  - Top bar: `← Back to Projects` | `<PROJECT> / CASE STUDY`.
  - Hero header: Category/Year label, Live Site (solid `#E8470A` button) & GitHub (outlined button), plus crisp preview frame.
  - **4-Row Spec Table:** `Role`, `Stack`, `Architecture`, `Year`.
  - **Problem & Design/Engineering Philosophy** + **Numbered Feature Breakdown (`01–04`)** + **Key Engineering Learnings (`01–04`)**.
  - **Bottom Transition Block:** `Next Project →` seamlessly cycling to the next project.
- Keep `/projects` as the filterable & searchable full archive (ready to hold 4, 6, or 10+ projects cleanly once Naresh supplies his full project list).

### Feature 5: Re-Theme Supporting Routes to Match Editorial System (ENHANCE)
- Align `/skills`, `/certificates`, `/resume`, `/about`, `/blog` (Dev Log), `/contact`, and `CommandPalette` (`cmdk`) with the `#0a0a0a` / `#EAE4D5` / `#E8470A` palette and `Barlow Condensed` + `Barlow` + `JetBrains Mono` typography so there is **zero visual mismatch** when navigating between `/` and sub-pages.
- Re-theme `Resume.jsx` with a crisp editorial print/dark layout and keep one-click PDF Download / Open / Print.

---

## 5. Multi-Project Expansion Readiness

To support the upcoming batch of projects Naresh plans to provide:
- `src/data/projects.js` will support `slug`, `order` (`"01"`, `"02"`, ...), `featured` (shown on Home `01 / SELECTED WORK`), `category` (`MERN Full-Stack`, `Frontend / React`, `Backend / API`, `Tools / Utility`), `specs` (`role`, `stack`, `architecture`, `year`), `features[]`, `learnings[]`, `image`, `liveUrl`, and `repoUrl`.
- Adding a new project will require **only** adding one object entry to `src/data/projects.js`—automatically generating its `/projects` card, `/projects/:slug` Case Study page, `Next Project` link, and `⌘K` Command Palette entry.

---

## 6. Phased Rollout Plan for PRD2 (`v3.0`)

1. **Phase A — Color, Typography & Motion Foundation:**
   - Remove `gsap` / `@gsap/react`, upgrade `framer-motion` to v12, install font packages (or Google Fonts), build `LenisContext`, `ScrambleText`, `CustomCursor`, and update `src/index.css` tokens (`#0a0a0a`, `#EAE4D5`, `#E8470A`).
2. **Phase B — Preloader, Floating HUD & Editorial Home (`/`):**
   - Implement Boot Preloader, Fixed-Hero Curtain Reveal, Pinned 3-Stage Stack Breakdown, Scroll-Scrubbed Word Reveal, and Interactive Contact Rows.
3. **Phase C — Dedicated Case Study Pages (`/projects/:slug`) & Project Expansion:**
   - Build `ProjectCaseStudy.jsx`, wire `/projects/:slug` in `App.jsx`, and integrate all new projects, live links, and GitHub links provided by Naresh.
4. **Phase D — Sub-Pages Visual Alignment & Final QA:**
   - Align `Skills`, `Certificates`, `Resume`, `About`, `Dev Log`, `Contact`, and `CommandPalette` with the new theme; verify ESLint, production build, mobile responsiveness, reduced-motion behavior, and 0 console/network errors in browser QA.
