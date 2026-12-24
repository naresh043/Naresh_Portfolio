# Phase 8 Technical Documentation — Hybrid 3D Digital Architecture

**Branch:** `3Dwork`  
**Stack Added (React 18.3.1 Compatible):** `three@0.170.0`, `@react-three/fiber@8.17.10`, `@react-three/drei@9.122.0`  
**Unused Deps Removed:** `react-hook-form`, `@hookform/resolvers`, `zod` (frontend; backend `zod@3.25.76` untouched)  
**PWA Precache Impact:** Reduced from `2,304.37 KiB` (83 entries) → **`1,568.67 KiB` (87 entries, −32%)** via WebP conversion + `vendor-3d-*.js` / 3D asset precache exclusion.

## 1. Architecture Overview

`NARESH.DEV` uses a **Hybrid Single-Canvas 3D Architecture**:
- **One persistent lazy-loaded `<Canvas>`** (`src/components/scene/PortfolioCanvas.jsx`) powers the entire `/` Home experience behind crisp, semantic, accessible HTML sections (`src/components/home/*`).
- **One standalone lazy `<Canvas>`** (`src/components/scene/ArchitectureScene.jsx`) powers the interactive 4-layer plate inspector on `/skills` (`/architecture` alias) — never mounted concurrently with Home's canvas.
- **Zero 3D bytes** are loaded by `/projects`, `/projects/:slug`, `/certificates`, `/resume`, `/about`, `/blog`, `/blog/:slug`, `/activity`, `/contact`, `/admin/login`, or `/admin`.
- **Zero backend / MongoDB / API changes** were required. All 3D scenes consume existing `useAboutData`, `useProjects`, `useSkillsData`, and Developer Activity hooks (with full static snapshot fallback).

## 2. Camera Stops (`STOP_IDS` / `sceneConstants.js`)

| Stop | Section ID | Corridor Z | 3D Sculpture | Data Source |
| :--- | :--- | ---: | :--- | :--- |
| `00` | `#stop-hero` | `0` | `IdentityCore` — concrete plinth, brushed housing, real WebP portrait, 3 orbital stack rings | `profile.avatarUrl` / `naresh-portrait.webp` |
| `01` | `#stop-projects` | `-16` | `ProjectPlinths` — curved arc of angled display monoliths w/ hover lift & camera nudge | `useProjects()` (featured real projects) |
| `02` | `#stop-architecture` | `-33` | `StackExplosion` — 4-tier brushed-titanium exploded chassis + GLSL data conduits (1-to-1 with 4 UI tabs) | `STACK_STAGES` / `ARCHITECTURE_FLOW` |
| `03` | `#stop-skills` | `-50` | `TechEcosystem` — concentric dual-ring machined lattice w/ category filter illumination | `useSkillsData()` + `usedIn[]` |
| `04` | `#stop-journey` | `-67` | `JourneyMonoliths` — stepped brushed steel milestone columns w/ beacon strips | `experience[]` + `education[]` |
| `05` | `#stop-activity` | `-84` | `ActivityMatrix` — single-draw-call `InstancedMesh` contribution relief wall (standby lattice when no GraphQL data) | `useGitHubContributionsQuery()` |
| `06` | `#stop-contact` | `-102` | `ContactHorizon` — counter-rotating monumental dual-ring aperture portal | `profile.email` + `socialLinks[]` |

## 3. Core Engineering Safeguards

- **Ref-Based Scroll (`ScrollStore.js` + `LenisContext.jsx`):** Zero React `setState` inside `useFrame`. Both Lenis wheel scrolling and native touch scrolling feed `scrollStore`; `CameraRig` uses `THREE.MathUtils.damp` for reversible forward/backward motion.
- **Proximity Culling (`ZoneGroup.jsx`):** Hides inactive stops outside transition radius inside `useFrame`, eliminating cross-stop bleed and cutting draw calls (`134 → 63–72` at Stop 02).
- **Zero-Download Lighting & Assets:** Procedural `<Environment frames={1}>` Lightformers (0 KB HDRI), procedural `useBrushedPlateTexture()` (0 KB), WebP optimized screenshots (`952 KB → 147 KB`), zero Draco/KTX2/WASM (preserves strict `public/_headers` CSP untouched).
- **Adaptive Tiers & Fallbacks (`SceneCapabilities.js`):** Detects `prefers-reduced-motion: reduce`, `saveData`, `deviceMemory`, `hardwareConcurrency`, mobile pointer, and WebGL support → selects `high` / `medium` / `low` / `static`. Handles `webglcontextlost` / `webglcontextrestored`, pauses rendering when tab is hidden (`visibilitychange`), and renders `StaticStageFallback` + HTML portrait with zero Three.js downloads when WebGL or motion is disabled.
- **Diagnostics:** Append `?debug3d=1` in dev mode for live FPS, draw calls, triangles, geometries, textures, active stop, and scroll %.

## 4. Measured Production Bundles (`vite build`)

- **Critical-Path `/` (Non-3D, gzip):** `vendor-react` `55.37 kB` + `vendor-motion` `45.21 kB` + `vendor-data` `33.74 kB` + `index` `27.38 kB` + `vendor-ux` `14.54 kB` + `Home` `11.07 kB` + `index.css` `13.66 kB` ≈ **`200.97 kB` gzip**.
- **Lazy 3D Chunks (gzip):** `vendor-3d` **`245.72 kB`** (`894.55 kB` raw), `PortfolioCanvas` **`10.00 kB`**, `ArchitectureScene` **`2.06 kB`**.
- **PWA Precache:** **`1,568.67 KiB`** (`87` entries; `vendor-3d-*.js` excluded).
