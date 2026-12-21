import { clientsClaim, setCacheNameDetails } from "workbox-core";
import { cleanupOutdatedCaches, matchPrecache, precacheAndRoute } from "workbox-precaching";
import { registerRoute } from "workbox-routing";
import { CacheFirst, NetworkFirst, StaleWhileRevalidate } from "workbox-strategies";
import { CacheableResponsePlugin } from "workbox-cacheable-response";
import { ExpirationPlugin } from "workbox-expiration";

setCacheNameDetails({
  prefix: "naresh-dev",
  suffix: "v1",
});

// Take control of open tabs only after the new SW is explicitly activated by the user
clientsClaim();

// Remove precaches from previous service worker revisions safely
cleanupOutdatedCaches();

// Precache static app shell and versioned build assets injected by vite-plugin-pwa.
// Disable directoryIndex so "/" flows through the Network-First navigation route below
// consistently with "/projects", "/about", etc.
precacheAndRoute(self.__WB_MANIFEST || [], {
  directoryIndex: null,
});

// Listen for explicit user-confirmed update activation
self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

// Helper: verify a request carries no Authorization header (never cache authenticated traffic)
function hasAuthHeader(request) {
  return request.headers.has("Authorization") || request.headers.has("authorization");
}

// Helper: detect private/signed Cloudinary URLs (only public assets may be cached)
function isPrivateCloudinaryUrl(url) {
  const path = url.pathname.toLowerCase();
  if (path.includes("/authenticated/") || path.includes("/private/")) {
    return true;
  }
  if (path.includes("/s--")) {
    return true;
  }
  if (url.searchParams.has("signature") || url.searchParams.has("__cld_token__")) {
    return true;
  }
  return false;
}

// Helper: fetch with a bounded timeout so slow/flaky networks fall back gracefully
async function fetchWithTimeout(request, timeoutMs = 4000, init = undefined) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(request, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function getPrecachedPage(path) {
  return (await matchPrecache(path)) || (await matchPrecache(path.replace(/^\//, "")));
}

// ---------------------------------------------------------------------------
// 1. ADMIN ROUTES — STRICTLY NETWORK-ONLY (NO PUBLIC CACHING)
// ---------------------------------------------------------------------------
registerRoute(
  ({ request, url }) =>
    request.mode === "navigate" &&
    url.origin === self.location.origin &&
    url.pathname.startsWith("/admin"),
  async ({ request }) => {
    try {
      return await fetch(request, { cache: "no-store" });
    } catch {
      const offlinePage = await getPrecachedPage("/offline.html");
      return (
        offlinePage ||
        new Response("You are offline. Reconnect to access the Admin CMS.", {
          status: 503,
          headers: { "Content-Type": "text/plain; charset=utf-8" },
        })
      );
    }
  }
);

// ---------------------------------------------------------------------------
// 2. PUBLIC HTML NAVIGATION — NETWORK-FIRST WITH SPA + OFFLINE FALLBACK
// ---------------------------------------------------------------------------
registerRoute(
  ({ request, url }) =>
    request.method === "GET" &&
    request.mode === "navigate" &&
    url.origin === self.location.origin &&
    !url.pathname.startsWith("/admin") &&
    !url.pathname.startsWith("/api/") &&
    !url.pathname.endsWith(".pdf"),
  async ({ request }) => {
    try {
      return await fetchWithTimeout(request, 4500);
    } catch {
      const shell = await getPrecachedPage("/index.html");
      if (shell) return shell;
      const offline = await getPrecachedPage("/offline.html");
      if (offline) return offline;
      return new Response(
        "You're currently offline. Reconnect to explore NARESH.DEV.",
        {
          status: 503,
          headers: { "Content-Type": "text/plain; charset=utf-8" },
        }
      );
    }
  }
);

// ---------------------------------------------------------------------------
// 3. PUBLIC PORTFOLIO SNAPSHOT API ONLY — NETWORK-FIRST (SHORT TTL)
//    NEVER caches: /api/auth/*, /api/contact*, /api/upload*, /api/analytics*,
//    /api/health*, /api/*/admin/*, /api/admin/*, /api/career/*, non-GET, or Authorized calls.
// ---------------------------------------------------------------------------
registerRoute(
  ({ request, url }) => {
    if (request.method !== "GET") return false;
    if (hasAuthHeader(request)) return false;
    // Allow exact public read-only snapshot endpoint across same-origin or Render backend
    const normalizedPath = url.pathname.replace(/\/+$/, "");
    return normalizedPath === "/api/portfolio";
  },
  new NetworkFirst({
    cacheName: "naresh-public-api-v1",
    networkTimeoutSeconds: 4,
    plugins: [
      new CacheableResponsePlugin({
        statuses: [200],
      }),
      new ExpirationPlugin({
        maxEntries: 5,
        maxAgeSeconds: 24 * 60 * 60, // 24 hours max so stale content never persists indefinitely
        purgeOnQuotaError: true,
      }),
    ],
  })
);

// ---------------------------------------------------------------------------
// 3b. PUBLIC DEVELOPER ACTIVITY APIS — NETWORK-FIRST (SHORT 1-HOUR MAX TTL)
//     Strictly allowlists public read-only GitHub & curated LinkedIn endpoints.
//     NEVER caches /api/admin/*, Authorization headers, or non-GET requests.
// ---------------------------------------------------------------------------
const PUBLIC_ACTIVITY_API_PATHS = new Set([
  "/api/github/profile",
  "/api/github/repositories",
  "/api/github/contributions",
  "/api/github/activity",
  "/api/github/summary",
  "/api/linkedin/updates",
]);

registerRoute(
  ({ request, url }) => {
    if (request.method !== "GET") return false;
    if (hasAuthHeader(request)) return false;
    const normalizedPath = url.pathname.replace(/\/+$/, "");
    if (normalizedPath.startsWith("/api/admin/")) return false;
    return PUBLIC_ACTIVITY_API_PATHS.has(normalizedPath);
  },
  new NetworkFirst({
    cacheName: "naresh-public-activity-v1",
    networkTimeoutSeconds: 5,
    plugins: [
      new CacheableResponsePlugin({
        statuses: [200],
      }),
      new ExpirationPlugin({
        maxEntries: 20,
        maxAgeSeconds: 60 * 60, // 1 hour max so stale activity is bounded
        purgeOnQuotaError: true,
      }),
    ],
  })
);

// ---------------------------------------------------------------------------
// 4. PUBLIC CLOUDINARY IMAGES — CACHE-FIRST WITH SIZE & EXPIRY LIMITS
// ---------------------------------------------------------------------------
registerRoute(
  ({ request, url }) =>
    request.method === "GET" &&
    !hasAuthHeader(request) &&
    url.hostname === "res.cloudinary.com" &&
    !isPrivateCloudinaryUrl(url) &&
    request.destination === "image",
  new CacheFirst({
    cacheName: "naresh-cloudinary-images-v1",
    plugins: [
      new CacheableResponsePlugin({
        statuses: [200],
      }),
      new ExpirationPlugin({
        maxEntries: 80,
        maxAgeSeconds: 14 * 24 * 60 * 60, // 14 days
        purgeOnQuotaError: true,
      }),
    ],
  })
);

// ---------------------------------------------------------------------------
// 5. LOCAL CERTIFICATE IMAGES — RUNTIME CACHE-FIRST (NOT PRECACHED TO SAVE DATA)
// ---------------------------------------------------------------------------
registerRoute(
  ({ request, url }) =>
    request.method === "GET" &&
    url.origin === self.location.origin &&
    url.pathname.startsWith("/certificates/"),
  new CacheFirst({
    cacheName: "naresh-certificates-v1",
    plugins: [
      new CacheableResponsePlugin({
        statuses: [200],
      }),
      new ExpirationPlugin({
        maxEntries: 30,
        maxAgeSeconds: 30 * 24 * 60 * 60, // 30 days
        purgeOnQuotaError: true,
      }),
    ],
  })
);

// ---------------------------------------------------------------------------
// 6. RESUME PDF — NETWORK-FIRST SO UPDATES SHOW IMMEDIATELY ONLINE
// ---------------------------------------------------------------------------
registerRoute(
  ({ request, url }) =>
    request.method === "GET" &&
    !hasAuthHeader(request) &&
    url.origin === self.location.origin &&
    url.pathname === "/nareshresume.pdf",
  new NetworkFirst({
    cacheName: "naresh-resume-v1",
    networkTimeoutSeconds: 4,
    plugins: [
      new CacheableResponsePlugin({
        statuses: [200],
      }),
      new ExpirationPlugin({
        maxEntries: 3,
        maxAgeSeconds: 7 * 24 * 60 * 60, // 7 days
        purgeOnQuotaError: true,
      }),
    ],
  })
);

// ---------------------------------------------------------------------------
// 7. GOOGLE FONTS — STALE-WHILE-REVALIDATE CSS & CACHE-FIRST FONT BINARIES
// ---------------------------------------------------------------------------
registerRoute(
  ({ request, url }) =>
    request.method === "GET" && url.origin === "https://fonts.googleapis.com",
  new StaleWhileRevalidate({
    cacheName: "naresh-google-fonts-styles-v1",
    plugins: [
      new CacheableResponsePlugin({
        statuses: [0, 200],
      }),
      new ExpirationPlugin({
        maxEntries: 10,
        maxAgeSeconds: 30 * 24 * 60 * 60,
        purgeOnQuotaError: true,
      }),
    ],
  })
);

registerRoute(
  ({ request, url }) =>
    request.method === "GET" && url.origin === "https://fonts.gstatic.com",
  new CacheFirst({
    cacheName: "naresh-google-fonts-files-v1",
    plugins: [
      new CacheableResponsePlugin({
        statuses: [0, 200],
      }),
      new ExpirationPlugin({
        maxEntries: 25,
        maxAgeSeconds: 365 * 24 * 60 * 60,
        purgeOnQuotaError: true,
      }),
    ],
  })
);
