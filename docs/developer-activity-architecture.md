# Phase 7 Technical Documentation — Developer Activity & Social Integration

**Feature Area:** Live/Cached GitHub Activity, Repository Showcase, Contribution Graph & Curated LinkedIn Updates  
**Baseline:** `NARESH.DEV` (`dev` branch, post-`c82d7f6`, Phase 7 implementation)  
**Companion Docs:** [PRD5.md](./PRD5.md) | [project-status.md](./project-status.md)

---

## 1. Architecture Overview

Phase 7 extends the existing **React 18 + Vite 5 + TanStack Query v5** frontend and **Express 4 + Mongoose 8** backend with zero additional npm dependencies and no second server.

```mermaid
flowchart TD
    Visitor["Portfolio Visitor (/activity)"] --> SPA["React 18 SPA + TanStack Query v5"]
    Admin["Admin Browser (/admin)"] --> SPA
    SPA --> SW["Service Worker (src/sw.js NetworkFirst)"]

    SW -->|"Public GET only (no Auth header)"| Express["Existing Express API (server/src/index.js)"]
    Admin -->|"Bearer JWT (Network-Only, no-store)"| Express

    Express --> GHRoute["/api/github/* (rate-limited)"]
    Express --> LIRoute["/api/linkedin/updates"]
    Express --> AdminRoute["/api/admin/* (verifyAdmin)"]

    GHRoute --> GHService["githubService.js"]
    AdminRoute --> GHService
    GHService --> Cache["memoryCache.js (TTL + single-flight + stale fallback)"]
    Cache --> GitHub["Official GitHub REST & GraphQL API"]
    GHService -.->|"Featured overlay / username config (optional if DB down)"| Mongo[("MongoDB Atlas")]

    LIRoute --> LIService["linkedinService.js"]
    AdminRoute --> LIService
    LIService --> Mongo
    AdminRoute --> Upload["Existing /api/upload?folder=linkedin"]
    Upload --> Cloud["Cloudinary CDN"]
```

---

## 2. GitHub API Integration Flow

All upstream GitHub calls originate strictly from `server/src/services/githubService.js` — never directly from the browser — so credentials remain server-side and rate limits are shared across visitors through caching.

1. **Profile (`GET /api/github/profile`)**: Calls `GET https://api.github.com/users/{username}` and returns normalized avatar, name, bio, location, followers, following, public repo count, and `fetchedAt`.
2. **Repositories (`GET /api/github/repositories?languages=true`)**: Paginates `GET https://api.github.com/users/{username}/repos?per_page=100&sort=updated&type=owner` following `Link: <...>; rel="next"` headers (capped at 10 pages / 1,000 repos), sanitizes `homepage` URLs to `http(s)` only, overlays MongoDB `FeaturedRepo` curation metadata (matching `githubRepoId` first to survive renames, then lowercase `owner/repoName`), filters hidden repos on public responses, and optionally samples code-byte histograms. On the frontend, `RepositoryShowcase.jsx` caches the complete fetched list in TanStack Query and applies **progressive client-side reveal**: `6` repositories initially, **`Show More Repositories`** (`+6` per click), **`Show Less`** (collapses to `6`), live `Showing X of Y repositories` counter, and synchronous reset to `6` whenever search, language, sort, `Featured Only`, `Hide Forks`, or `Clear Filters` changes (no extra API requests and zero duplicate items).
3. **Language Distribution**:
   - **Code Bytes (`byteDistribution`)**: Calls `/repos/{owner}/{repo}/languages` for up to 12 active non-fork repositories (featured first, then most recently pushed; concurrency 4; skipped automatically if remaining rate limit is below 20 unauthenticated / 25 authenticated). Explicitly reports `sampledRepoCount`, `totalPublicNonForkRepos`, `excludedRepos`, and `totalBytes`.
   - **Repository Count (`repoCountDistribution`)**: Counts primary `language` metadata across visible non-fork repositories (excluding repositories with `language: null`). Clearly labeled as repository count, **never** presented as code-byte percentages.
4. **Public Activity (`GET /api/github/activity?page=1&limit=15`)**: Calls `GET https://api.github.com/users/{username}/events/public?per_page=30&page={1..3}` and normalizes `PushEvent`, `CreateEvent`, `DeleteEvent`, `PullRequestEvent`, `PullRequestReviewEvent`, `IssuesEvent`, `IssueCommentEvent`, `ReleaseEvent`, `WatchEvent`, `ForkEvent`, and `PublicEvent`. Explicitly carries a retention note explaining GitHub's ~90-day / 300-event public API limit.
5. **Unified Summary (`GET /api/github/summary?range=last12m`)**: Uses `Promise.allSettled` across profile, repositories, contributions, and activity so a failure in one upstream endpoint returns `isPartial: true` + `errors` map instead of crashing the entire payload.

---

## 3. Contribution Data Retrieval Flow

The unauthenticated GitHub REST API does not return the full contribution calendar. Phase 7 implements **Option A (Official GitHub GraphQL API)** exclusively:

```mermaid
sequenceDiagram
    participant C as /activity UI
    participant E as GET /api/github/contributions
    participant M as memoryCache (45m TTL)
    participant G as GitHub GraphQL API

    C->>E: ?range=last12m | currentYear | previousYear
    alt GITHUB_TOKEN not set in backend env
        E-->>C: 200 { available: false, reason: "missing_token", totalContributions: null, weeks: [] }
    else GITHUB_TOKEN configured
        E->>M: Check key github:contributions:{user}:{range}
        alt Cache Hit
            M-->>E: Cached calendar + fetchedAt
        else Cache Miss
            E->>G: POST /graphql (Bearer token, 8s timeout)
            G-->>E: contributionCalendar weeks/days
            E->>E: Calculate currentStreak, longestStreak, activeDays
            E->>M: Store for 45 min
        end
        E-->>C: 200 { available: true, source: "github-graphql", weeks, streaks, fetchedAt }
    end
```

- **Streak Accuracy**: Sorted daily cells up to today UTC; `currentStreak` allows today to have `0` contributions so an ongoing streak from yesterday isn't broken before the day's first commit. Future dates are ignored.
- **Honesty Guarantee**: When `GITHUB_TOKEN` is unset, the endpoint returns `available: false` and the UI displays an honest configuration notice rather than fabricating numbers or repurposing public events as a calendar.

---

## 4. Caching Strategy & Rate-Limit Awareness

Implemented in `server/src/utils/memoryCache.js` (bounded at 80 entries, single-flight promise deduplication, stale-while-error fallback):

| Data Type | Cache TTL | SW Runtime Cache (`src/sw.js`) | TanStack Query `staleTime` |
| :--- | :--- | :--- | :--- |
| GitHub Profile | 20 min | `NetworkFirst` (1 hr max) | 15 min |
| GitHub Repositories | 20 min | `NetworkFirst` (1 hr max) | 15 min |
| Language Byte Stats | 60 min | Included inside `/repositories` response | 15 min |
| Contribution Calendar | 45 min | `NetworkFirst` (1 hr max) | 30 min |
| Public Activity Events | 10 min | `NetworkFirst` (1 hr max) | 5 min |
| LinkedIn Curated Updates | DB-backed (`Cache-Control: no-cache`) | `NetworkFirst` (1 hr max) | 2 min |
| **All `/api/admin/*` routes** | **Never cached (`no-store`)** | **Explicitly excluded** | Purged on logout / `401` |

- **Rate limits**: Tracks `X-RateLimit-Remaining`, `X-RateLimit-Limit`, and `X-RateLimit-Reset`. Converts HTTP `429` or `403` with `remaining === 0` into normalized `GITHUB_RATE_LIMIT` (`429`) errors. Serves stale cached public data with `isStale: true` when upstream fails transiently.
- **Timeouts**: All GitHub requests abort after `8000ms` via `AbortController`.

---

## 5. LinkedIn Update Management & Admin CRUD Flow

LinkedIn does not grant unrestricted public read access to personal posts, and scraping violates LinkedIn's Terms of Service. Phase 7 implements **Admin-managed curated updates** with strict attribution (`Portfolio-Curated Updates`) and zero fabricated engagement counters.

1. Admin authenticates via `/admin/login` (existing JWT flow).
2. Admin opens the **LinkedIn** tab in `/admin` (`LinkedInManager.jsx`).
3. Optional post image uploads reuse `POST /api/upload?folder=linkedin` (Multer memory + binary magic-byte check + Cloudinary `naresh_portfolio/linkedin` + buffer zeroing).
4. Zod v3 validates required `content` (5–3000 chars), safe LinkedIn `externalUrl` (`linkedin.com`, `*.linkedin.com`, or `lnkd.in`, `http:`/`https:` only), category enum, date, booleans, and `displayOrder`.
5. Content is rendered as safe escaped plain text in React (`whitespace-pre-line`, zero `dangerouslySetInnerHTML`).
6. Replaced or deleted images trigger `deleteFromCloudinary(publicId, "image")`.
7. Public `GET /api/linkedin/updates` strips `imagePublicId`, sends `Cache-Control: no-cache` (so Admin publish/unpublish/edit/delete changes appear immediately online), and returns `{ source: "admin-curated", updates, categories, fetchedAt }` with only `isPublished: true` records ordered by `{ isFeatured: -1, displayOrder: 1, publishedAt: -1 }`. An empty `linkedinupdates` collection legitimately returns `200` with `updates: []`, rendered as `"No professional updates published yet."` (distinct from `500`/network error `"LinkedIn updates are temporarily unavailable."`).

---

## 6. Database Models

### `server/src/models/GitHub.js`
- **`GitHubConfig`** (singleton `singletonKey: "primary"`): `username` (default `"naresh043"`), `timestamps`.
- **`FeaturedRepo`** (stores references + portfolio metadata only, never duplicated remote stats):
  - `owner`, `repoName`, `repoKey` (unique lowercase `${owner}/${repoName}`), `githubRepoId` (rename detection)
  - `isFeatured`, `isVisible`, `displayOrder`, `customLabel` (≤80 chars), `customDescription` (≤300 chars)
  - Indexes: `{ isFeatured: 1, displayOrder: 1 }`, `{ isVisible: 1, displayOrder: 1 }`

### `server/src/models/LinkedInUpdate.js`
- `title` (optional, ≤160), `content` (required, ≤3000), `externalUrl` (required, LinkedIn domain allowlist)
- `imageUrl`, `imagePublicId` (stripped on public reads), `category` (6-value enum), `publishedAt`, `isPublished`, `isFeatured`, `displayOrder`, `timestamps`
- Index: `{ isPublished: 1, isFeatured: -1, displayOrder: 1, publishedAt: -1 }`

---

## 7. API Endpoints

### Public Endpoints
| Method & Path | Rate Limit | Description |
| :--- | :--- | :--- |
| `GET /api/github/profile` | 45/min | Normalized public GitHub profile |
| `GET /api/github/repositories` | 45/min | Paginated owner repos + featured overlay (`?languages=true` adds byte stats) |
| `GET /api/github/contributions` | 45/min | GraphQL calendar & streaks (`?range=last12m\|currentYear\|previousYear`) |
| `GET /api/github/activity` | 45/min | Retained public events (`?page=1..3&limit=1..30`) |
| `GET /api/github/summary` | 45/min | Partial-failure-resilient dashboard snapshot |
| `GET /api/linkedin/updates` | 120/min | Published curated LinkedIn updates (`?category=...`) |

### Protected Admin Endpoints (`Authorization: Bearer <admin-jwt>`, `Cache-Control: no-store`)
| Method & Path | Description |
| :--- | :--- |
| `GET /api/admin/github/featured` | Configured username, saved curation, fetched repos, unavailable refs, token/cache diagnostics |
| `PUT /api/admin/github/featured` | Validate & atomically save username and curated repos (rejects duplicates) |
| `POST /api/admin/github/refresh` | Clear server-side GitHub cache (rate-limited: 6/min) |
| `GET /api/admin/linkedin/updates` | All LinkedIn updates including drafts & `imagePublicId` |
| `POST /api/admin/linkedin/updates` | Create LinkedIn update |
| `PUT /api/admin/linkedin/updates/reorder` | Bulk reorder updates by `displayOrder` |
| `PATCH /api/admin/linkedin/updates/:id` | Edit, publish/unpublish, or feature/unfeature an update |
| `DELETE /api/admin/linkedin/updates/:id` | Delete update & clean up Cloudinary image |

---

## 8. Environment Variables & Security Notes

In `server/.env` (template updated in `server/.env.example`):
- `GITHUB_USERNAME=naresh043` — default public username (also editable via Admin CMS).
- `GITHUB_TOKEN=` — **optional, backend-only**. Never prefix with `VITE_`. Use minimum read-only permissions (fine-grained read-only public profile/repos or classic `read:user` for GraphQL contributions).
- All external links pass both backend Zod validation and frontend `getSafeExternalHttpUrl()`.
- All `/api/admin/*` endpoints execute `verifyAdmin` server-side and set `Cache-Control: no-store`.
- `src/sw.js` caches only an explicit allowlist of public GET endpoints with no `Authorization` header.

---

## 9. Testing Instructions

```bash
# Backend Phase 7 unit & HTTP integration tests (Node built-in test runner, zero extra deps)
node --test server/src/scripts/testPhase7.mjs

# Syntax check server modules
node --check server/src/index.js
node --check server/src/services/githubService.js

# Frontend lint & production build
npm run lint
npm run build
```

---

## 10. Deployment Checklist & Known Limitations

1. Set `GITHUB_USERNAME` (optional; defaults to `naresh043`) and `GITHUB_TOKEN` (read-only) in the Render backend environment.
2. Confirm `VITE_API_URL` on Netlify points to the deployed Render API origin.
3. Confirm `CLIENT_ORIGINS` on Render includes `https://nareshsanjeev.netlify.app`.
4. Deploy backend first (Mongoose creates `githubconfigs`, `featuredrepos`, and `linkedinupdates` indexes automatically on boot), then deploy frontend.
5. Note: In-memory caching resets on server restart or across horizontal replicas; evaluate Redis only if multi-instance scaling is introduced later.
6. Note: Without `GITHUB_TOKEN`, the contribution calendar remains intentionally unavailable rather than estimated, and unauthenticated REST calls share GitHub's `60 req/hr/IP` quota across the hosting IP.
