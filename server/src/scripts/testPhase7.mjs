import test from "node:test";
import assert from "node:assert/strict";
import express from "express";
import jwt from "jsonwebtoken";
import { createMemoryCache } from "../utils/memoryCache.js";
import {
  featuredReposUpdateSchema,
  linkedinReorderSchema,
  linkedinUpdatePatchSchema,
  linkedinUpdateSchema,
} from "../validators/schemas.js";
import {
  buildLanguageCountDistribution,
  calculateContributionStreaks,
  getGitHubActivity,
  getGitHubContributions,
  getGitHubProfile,
  getGitHubRepositories,
  invalidateGitHubCache,
  isValidGitHubUsername,
  overlayFeaturedMetadata,
  resolveDateRange,
  sanitizeHttpUrl,
} from "../services/githubService.js";
import { ENV } from "../config/env.js";
import githubRoutes from "../routes/github.js";
import adminDeveloperRoutes from "../routes/adminDeveloper.js";
import { errorHandler } from "../middleware/errorHandler.js";

test("memoryCache caches hits, deduplicates inflight, invalidates, and falls back to stale", async () => {
  const cache = createMemoryCache({ maxEntries: 2 });
  let calls = 0;

  const loader = async () => {
    calls += 1;
    await new Promise((r) => setTimeout(r, 20));
    return { count: calls };
  };

  // Single-flight deduplication
  const [a, b] = await Promise.all([
    cache.remember("gh:one", 5000, loader),
    cache.remember("gh:one", 5000, loader),
  ]);
  assert.equal(calls, 1);
  assert.equal(a.data.count, 1);
  assert.equal(b.data.count, 1);

  // Cache hit
  const c = await cache.remember("gh:one", 5000, loader);
  assert.equal(calls, 1);
  assert.equal(c.cacheHit, true);

  // Force expiry by storing short entry and waiting
  await cache.remember("gh:stale", 1000, async () => ({ v: 42 }));
  await new Promise((r) => setTimeout(r, 1050));
  const staleRes = await cache.remember("gh:stale", 1000, async () => {
    throw new Error("Upstream 429");
  });
  assert.equal(staleRes.isStale, true);
  assert.equal(staleRes.data.v, 42);

  // Prefix invalidation & maxEntries eviction
  await cache.remember("other:1", 5000, async () => ({ ok: true }));
  assert.equal(cache.getStats().size, 2);
  const removed = cache.invalidate("gh:");
  assert.equal(removed, 1);
});

test("GitHub pure helpers sanitize URLs, validate usernames, compute streaks, and detect renames", () => {
  assert.equal(sanitizeHttpUrl("https://example.com/demo"), "https://example.com/demo");
  assert.equal(sanitizeHttpUrl("example.com/demo"), "https://example.com/demo");
  assert.equal(sanitizeHttpUrl("javascript:alert(1)"), "");
  assert.equal(sanitizeHttpUrl("data:text/html,boom"), "");
  assert.equal(sanitizeHttpUrl("https://ok.com/\nheader"), "");
  assert.equal(sanitizeHttpUrl("https://ok.com\\evil"), "");

  assert.equal(isValidGitHubUsername("naresh043"), true);
  assert.equal(isValidGitHubUsername("-bad"), false);
  assert.equal(isValidGitHubUsername("bad/name"), false);

  const range12 = resolveDateRange("last12m", new Date("2026-12-20T12:00:00Z"));
  assert.equal(range12.range, "last12m");
  assert.ok(range12.from.startsWith("2025-12-21"));
  assert.ok(range12.to.startsWith("2026-12-20"));

  const rangePrev = resolveDateRange("previousYear", new Date("2026-12-20T12:00:00Z"));
  assert.ok(rangePrev.from.startsWith("2025-01-01"));
  assert.ok(rangePrev.to.startsWith("2025-12-31"));

  const streaks = calculateContributionStreaks(
    [
      {
        contributionDays: [
          { date: "2026-12-15", contributionCount: 2 },
          { date: "2026-12-16", contributionCount: 4 },
          { date: "2026-12-17", contributionCount: 1 },
          { date: "2026-12-18", contributionCount: 0 },
          { date: "2026-12-19", contributionCount: 3 },
          { date: "2026-12-20", contributionCount: 0 }, // today 0 -> keeps streak ending yesterday!
          { date: "2026-12-21", contributionCount: 9 }, // future ignored
        ],
      },
    ],
    new Date("2026-12-20T12:00:00Z")
  );
  assert.deepEqual(streaks, {
    longestStreak: 3,
    currentStreak: 1,
    activeDays: 4,
  });

  const dist = buildLanguageCountDistribution([
    { name: "a", language: "JavaScript", fork: false },
    { name: "b", language: "JavaScript", fork: false },
    { name: "c", language: "Python", fork: false },
    { name: "d", language: null, fork: false },
    { name: "e", language: "Java", fork: true },
  ]);
  assert.equal(dist.method, "repo-count");
  assert.equal(dist.totalReposCounted, 3);
  assert.equal(dist.excludedWithoutLanguage, 1);
  assert.equal(dist.languages[0].name, "JavaScript");

  const { merged, unavailableFeatured } = overlayFeaturedMetadata(
    [
      { id: 101, name: "renamed-app", fullName: "naresh043/renamed-app", owner: "naresh043" },
    ],
    [
      {
        _id: "r1",
        owner: "naresh043",
        repoName: "old-name",
        repoKey: "naresh043/old-name",
        githubRepoId: 101,
        isFeatured: true,
        isVisible: true,
        displayOrder: 1,
        customLabel: "Flagship",
      },
      {
        _id: "r2",
        owner: "naresh043",
        repoName: "deleted-repo",
        repoKey: "naresh043/deleted-repo",
        githubRepoId: 999,
        isFeatured: true,
        isVisible: true,
        displayOrder: 2,
      },
    ]
  );
  assert.equal(merged[0].isFeatured, true);
  assert.equal(merged[0].customLabel, "Flagship");
  assert.equal(merged[0].renamedFrom, "old-name");
  assert.equal(unavailableFeatured.length, 1);
  assert.equal(unavailableFeatured[0].repoName, "deleted-repo");
});

test("Zod schemas validate LinkedIn URLs, patch payloads, reorder payloads, and duplicate featured repos", () => {
  const validLinkedIn = linkedinUpdateSchema.safeParse({
    title: "New Project Launch",
    content: "Shipped a role-based MERN platform with JWT authentication.",
    externalUrl: "https://www.linkedin.com/posts/nareshsanjeev_mern-activity-123",
    category: "Project Launch",
    publishedAt: "2026-12-20",
  });
  assert.equal(validLinkedIn.success, true);

  const validShort = linkedinUpdateSchema.safeParse({
    content: "Short link milestone post update.",
    externalUrl: "https://lnkd.in/abc123",
  });
  assert.equal(validShort.success, true);

  // Reject unsafe/non-LinkedIn URLs
  for (const badUrl of [
    "javascript:alert(1)",
    "data:text/html,<script>",
    "https://evil.example.com/posts/123",
    "ftp://linkedin.com/feed",
  ]) {
    const res = linkedinUpdateSchema.safeParse({
      content: "Valid body text content",
      externalUrl: badUrl,
    });
    assert.equal(res.success, false, `Expected failure for ${badUrl}`);
  }

  // Empty PATCH rejected
  assert.equal(linkedinUpdatePatchSchema.safeParse({}).success, false);
  assert.equal(
    linkedinUpdatePatchSchema.safeParse({ isPublished: false }).success,
    true
  );

  // Reorder schema
  assert.equal(
    linkedinReorderSchema.safeParse({
      items: [{ id: "507f1f77bcf86cd799439011", displayOrder: 0 }],
    }).success,
    true
  );

  // Duplicate featured repos rejected case-insensitively
  const dupRepos = featuredReposUpdateSchema.safeParse({
    username: "naresh043",
    repos: [
      { owner: "naresh043", repoName: "MyApp" },
      { owner: "naresh043", repoName: "myapp" },
    ],
  });
  assert.equal(dupRepos.success, false);

  // Invalid GitHub username rejected
  assert.equal(
    featuredReposUpdateSchema.safeParse({
      username: "bad username!",
      repos: [],
    }).success,
    false
  );
});

test("GitHub service paginates repos, handles rate limit 429, and reports missing GITHUB_TOKEN honestly", async () => {
  invalidateGitHubCache();
  const originalFetch = globalThis.fetch;
  const originalToken = ENV.GITHUB_TOKEN;
  ENV.GITHUB_TOKEN = "";

  const calls = [];
  globalThis.fetch = async (url) => {
    calls.push(String(url));
    const u = String(url);
    const headers = new Headers({
      "x-ratelimit-remaining": "55",
      "x-ratelimit-limit": "60",
      "x-ratelimit-reset": String(Math.floor(Date.now() / 1000) + 3600),
    });

    if (u.endsWith("/users/naresh043")) {
      return new Response(
        JSON.stringify({
          login: "naresh043",
          name: "Naresh S",
          avatar_url: "https://avatars.githubusercontent.com/u/1",
          bio: "MERN Stack Developer",
          html_url: "https://github.com/naresh043",
          public_repos: 2,
          followers: 5,
          following: 3,
        }),
        { status: 200, headers }
      );
    }

    if (u.includes("/users/naresh043/repos") && !u.includes("page=2")) {
      headers.set(
        "link",
        '<https://api.github.com/users/naresh043/repos?per_page=100&sort=updated&type=owner&page=2>; rel="next"'
      );
      return new Response(
        JSON.stringify([
          {
            id: 1,
            name: "alpha",
            full_name: "naresh043/alpha",
            owner: { login: "naresh043" },
            description: "First repo",
            language: "JavaScript",
            stargazers_count: 3,
            forks_count: 1,
            open_issues_count: 0,
            html_url: "https://github.com/naresh043/alpha",
            homepage: "javascript:alert(1)", // must be sanitized out
            updated_at: "2026-12-19T00:00:00Z",
          },
        ]),
        { status: 200, headers }
      );
    }

    if (u.includes("page=2")) {
      return new Response(
        JSON.stringify([
          {
            id: 2,
            name: "beta",
            full_name: "naresh043/beta",
            owner: { login: "naresh043" },
            description: "Second repo",
            language: "TypeScript",
            stargazers_count: 2,
            forks_count: 0,
            open_issues_count: 1,
            html_url: "https://github.com/naresh043/beta",
            homepage: "https://beta.example.com",
            updated_at: "2026-12-18T00:00:00Z",
          },
        ]),
        { status: 200, headers }
      );
    }

    if (u.includes("/events/public")) {
      return new Response(
        JSON.stringify([
          {
            id: "ev-1",
            type: "PushEvent",
            repo: { name: "naresh043/alpha" },
            payload: {
              ref: "refs/heads/main",
              size: 2,
              head: "abc123",
              commits: [{ message: "feat: add activity dashboard" }],
            },
            created_at: "2026-12-20T01:00:00Z",
          },
        ]),
        { status: 200, headers }
      );
    }

    return new Response(JSON.stringify({ message: "rate limit exceeded" }), {
      status: 429,
      headers,
    });
  };

  try {
    const profile = await getGitHubProfile("naresh043");
    assert.equal(profile.profile.login, "naresh043");
    assert.equal(profile.profile.publicRepos, 2);

    const repos = await getGitHubRepositories({ includeLanguages: false });
    assert.equal(repos.repositories.length, 2);
    assert.equal(repos.repositories[0].homepage, ""); // javascript: stripped
    assert.equal(repos.repositories[1].homepage, "https://beta.example.com/");

    const contrib = await getGitHubContributions("last12m");
    assert.equal(contrib.available, false);
    assert.equal(contrib.reason, "missing_token");
    assert.equal(contrib.totalContributions, null);

    const activity = await getGitHubActivity({ page: 1, limit: 10 });
    assert.equal(activity.events.length, 1);
    assert.equal(activity.events[0].actionLabel, "Pushed 2 commits");
    assert.equal(
      activity.events[0].url,
      "https://github.com/naresh043/alpha/commit/abc123"
    );

    // Rate limit 429 throws clean normalized error when no cache exists
    invalidateGitHubCache();
    globalThis.fetch = async () =>
      new Response(JSON.stringify({ message: "API rate limit exceeded" }), {
        status: 429,
        headers: new Headers({ "x-ratelimit-remaining": "0" }),
      });

    await assert.rejects(
      () => getGitHubProfile("rate-limited-user"),
      (err) => err.statusCode === 429 && err.code === "GITHUB_RATE_LIMIT"
    );
  } finally {
    globalThis.fetch = originalFetch;
    ENV.GITHUB_TOKEN = originalToken;
    invalidateGitHubCache();
  }
});

test("Admin endpoints enforce JWT auth, role 403, no-store header, and ObjectId validation", async () => {
  const app = express();
  app.use(express.json());
  app.use("/api/github", githubRoutes);
  app.use("/api/admin", adminDeveloperRoutes);
  app.use(errorHandler);

  const server = app.listen(0);
  const { port } = server.address();
  const base = `http://127.0.0.1:${port}`;

  const nonAdminToken = jwt.sign({ id: "u1", role: "viewer" }, ENV.JWT_SECRET);
  const adminToken = jwt.sign(
    { id: "a1", role: "admin", email: "admin@test.local" },
    ENV.JWT_SECRET
  );

  try {
    // 1. Unauthenticated requests rejected with 401
    for (const [method, path] of [
      ["GET", "/api/admin/github/featured"],
      ["PUT", "/api/admin/github/featured"],
      ["POST", "/api/admin/github/refresh"],
      ["GET", "/api/admin/linkedin/updates"],
      ["POST", "/api/admin/linkedin/updates"],
      ["PATCH", "/api/admin/linkedin/updates/507f1f77bcf86cd799439011"],
      ["DELETE", "/api/admin/linkedin/updates/507f1f77bcf86cd799439011"],
    ]) {
      const res = await fetch(`${base}${path}`, { method });
      assert.equal(res.status, 401, `${method} ${path} must require auth`);
    }

    // 2. Non-admin token rejected with 403
    const forbidden = await fetch(`${base}/api/admin/github/refresh`, {
      method: "POST",
      headers: { Authorization: `Bearer ${nonAdminToken}` },
    });
    assert.equal(forbidden.status, 403);

    // 3. Valid admin token succeeds on cache refresh with Cache-Control: no-store
    const ok = await fetch(`${base}/api/admin/github/refresh`, {
      method: "POST",
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(ok.status, 200);
    assert.equal(ok.headers.get("cache-control"), "no-store");

    // 4. Malformed ObjectId returns 400
    const badId = await fetch(`${base}/api/admin/linkedin/updates/not-an-id`, {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${adminToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ isPublished: false }),
    });
    assert.equal(badId.status, 400);

    // 5. Invalid reorder ID returns 400
    const badReorder = await fetch(`${base}/api/admin/linkedin/updates/reorder`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${adminToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ items: [{ id: "bad", displayOrder: 0 }] }),
    });
    assert.equal(badReorder.status, 400);

    // 6. Public contributions endpoint works without auth and never leaks token
    const contribRes = await fetch(`${base}/api/github/contributions?range=last12m`);
    assert.equal(contribRes.status, 200);
    const bodyText = await contribRes.text();
    const contribJson = JSON.parse(bodyText);
    assert.equal(contribJson.available, false);
    assert.ok(!/Bearer |ghp_|github_pat_/i.test(bodyText));
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
