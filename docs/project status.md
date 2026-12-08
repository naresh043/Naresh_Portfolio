# Project Status — Naresh_Portfolio

**Last Updated:** December 8, 2026  
**Active Version:** `v3.1` (`PRD2` Enhanced Scroll Choreography, Deduplicated Tab Architecture & 5-Project Archive)  
**Documentation:** [PRD v1](./PRD.md) | [PRD v2 (`PRD2`)](./PRD2.md) | [More Projects Input](./moreProjects.md)

---

## 1. Current Project Status Summary

| Phase / Milestone | Status | Details |
| :--- | :--- | :--- |
| **Unrelated Files & Template Cleanup** | Done | Removed `Gallery`, `tmp_docs/`, `photos/cetificates/`, `public/certs/`, `public/logos/`, `public/gallery/`, unused template PNGs, `gsap`, `d3`, `emailjs-com`, and unused helper files. |
| **PRD2 (`v3.0`) Design System & Motion** | Done | `#0a0a0a` / `#EAE4D5` / `#E8470A` palette, `Barlow Condensed` + `Barlow` + `JetBrains Mono` typography, `BootPreloader`, `ScrambleText`, `CustomCursor`, and `ProjectPlaceholder`. |
| **Universal Lenis & Scroll Effects (`v3.1`)** | Done | Added `ResizeObserver` auto-resize to `LenisContext`, global `ScrollProgressBar`, `EditorialPageHeader` scroll-parallax watermarks, continuous `useScroll` transforms in Home `02 / STACK BREAKDOWN` (rotating reticle + smooth vertical rail), scroll-scrubbed timelines in `About` & `Architecture`, and `whileInView` reveals across every route. |
| **Zero-Duplication Tab Architecture (`v3.1`)** | Done | Eliminated repetitive skill boxes and verbose duplicate blocks across tabs. Replaced repetitive `Skills` label with `Architecture` (4-layer MERN flow + project traceability orbs), focused `About` on Journey/Experience/Education, and streamlined `Resume` into an Executive CV + PDF Hub. |
| **5-Project Archive & Case Studies** | Done (URLs Pending for 3) | Added `03 ConnectMeet`, `04 HomeBuild Tracker`, and `05 Make My Marriage` with real screenshots from `photos/project-img/` alongside `01 Inventory & Order System` and `02 E-Tech`. `docs/moreProjects.md` is currently `0` bytes, so Live/GitHub URLs for projects 03–05 are awaiting your saved links. |

---

## 2. Active Routes & Distinct Responsibilities
- `/` (`Home`) — Editorial 5-act scroll showcase (`Hero` → `Selected Work` → `Pinned Stack Breakdown` → `Engineering Philosophy` → `Quick Contact`)
- `/projects` & `/projects/:slug` (`Projects` & `ProjectCaseStudy`) — Complete 5-project archive + full-page editorial case studies with scroll-parallax previews
- `/skills` & `/architecture` (`Architecture`) — Scroll-scrubbed 4-layer MERN Request-to-Persistence Blueprint + interactive tech traceability orbs
- `/about` (`About`) — Engineering mindset, core pillars, and scroll-scrubbed AlterSquare Internship & Education timeline
- `/certificates` (`Certificates`) — 8 verified credentials with filter tabs and keyboard-navigable lightbox
- `/resume` (`Resume`) — Compact Executive CV snapshot + Download / Open / Print PDF Hub
- `/blog` (`Dev Log`) — 4 MERN/React technical deep-dive notes with inline code chips & reactions
- `/contact` (`Contact`) — Copyable contact cards + EmailJS form (`mailto:` fallback)

---

## 3. Pending User Inputs
1. **Save `docs/moreProjects.md`:** Paste and save the Live URLs, GitHub repo URLs, and any extra tech details for **ConnectMeet**, **HomeBuild Tracker**, and **Make My Marriage** (currently `docs/moreProjects.md` is `0` bytes).
2. **EmailJS Keys:** Configure `VITE_EMAILJS_SERVICE_ID`, `VITE_EMAILJS_TEMPLATE_ID`, and `VITE_EMAILJS_PUBLIC_KEY` in `.env` and Netlify environment variables.
