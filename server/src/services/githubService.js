import mongoose from "mongoose";
import { ENV } from "../config/env.js";
import { GitHubConfig, FeaturedRepo } from "../models/GitHub.js";
import { createMemoryCache } from "../utils/memoryCache.js";

const GITHUB_API_BASE = "https://api.github.com";
const GITHUB_GRAPHQL_URL = "https://api.github.com/graphql";
const GITHUB_USERNAME_RE = /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$/;

const TTL = {
  profile: 20 * 60 * 1000, // 20 min
  repos: 20 * 60 * 1000, // 20 min
  languages: 60 * 60 * 1000, // 60 min
  contributions: 45 * 60 * 1000, // 45 min
  activity: 10 * 60 * 1000, // 10 min
};

const REQUEST_TIMEOUT_MS = 8000;
const MAX_REPO_PAGES = 10;
const MAX_LANGUAGE_SAMPLE_REPOS = 12;
const LANGUAGE_CONCURRENCY = 4;

const cache = createMemoryCache({ maxEntries: 80 });
let lastRateLimit = null;

function isDbReady() {
  return mongoose.connection.readyState === 1;
}

export function sanitizeHttpUrl(raw) {
  if (typeof raw !== "string") return "";
  const trimmed = raw.trim();
  if (!trimmed) return "";
  for (let i = 0; i < trimmed.length; i += 1) {
    const code = trimmed.charCodeAt(i);
    if (code < 32 || code === 127 || code === 92) return "";
  }
  try {
    const candidate = /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)
      ? trimmed
      : `https://${trimmed}`;
    const parsed = new URL(candidate);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return "";
    }
    return parsed.href;
  } catch {
    return "";
  }
}

export function isValidGitHubUsername(name) {
  return typeof name === "string" && GITHUB_USERNAME_RE.test(name.trim());
}

export function getRateLimitSnapshot() {
  return lastRateLimit;
}

function captureRateLimit(headers) {
  if (!headers) return;
  const remaining = headers.get("x-ratelimit-remaining");
  const limit = headers.get("x-ratelimit-limit");
  const reset = headers.get("x-ratelimit-reset");
  if (remaining === null && limit === null) return;
  const resetEpoch = reset ? Number(reset) * 1000 : null;
  lastRateLimit = {
    remaining: remaining !== null ? Number(remaining) : null,
    limit: limit !== null ? Number(limit) : null,
    resetAt:
      resetEpoch && Number.isFinite(resetEpoch)
        ? new Date(resetEpoch).toISOString()
        : null,
    authenticated: Boolean(ENV.GITHUB_TOKEN),
  };
}

function buildHeaders(extra = {}) {
  const headers = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "NARESH.DEV-Portfolio",
    ...extra,
  };
  if (ENV.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${ENV.GITHUB_TOKEN}`;
  }
  return headers;
}

async function githubFetch(url, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const response = await fetch(url, {
      ...options,
      headers: buildHeaders(options.headers),
      signal: controller.signal,
    });
    captureRateLimit(response.headers);

    if (!response.ok) {
      let apiMessage = "";
      try {
        const errBody = await response.json();
        apiMessage = typeof errBody?.message === "string" ? errBody.message : "";
      } catch {
        // ignore non-JSON upstream errors
      }
      const rateRemaining = response.headers.get("x-ratelimit-remaining");
      const isRateLimited =
        response.status === 429 ||
        (response.status === 403 &&
          (rateRemaining === "0" || /rate limit/i.test(apiMessage)));

      const error = new Error(
        isRateLimited
          ? "GitHub API rate limit reached. Please retry after reset."
          : response.status === 404
            ? "GitHub resource not found."
            : apiMessage || `GitHub API responded with status ${response.status}.`
      );
      error.statusCode = isRateLimited
        ? 429
        : response.status === 404
          ? 404
          : 502;
      error.code = isRateLimited
        ? "GITHUB_RATE_LIMIT"
        : response.status === 404
          ? "GITHUB_NOT_FOUND"
          : "GITHUB_UPSTREAM_ERROR";
      error.rateLimit = lastRateLimit;
      throw error;
    }

    return response;
  } catch (err) {
    if (err?.name === "AbortError") {
      const timeoutErr = new Error("GitHub API request timed out.");
      timeoutErr.statusCode = 504;
      timeoutErr.code = "GITHUB_TIMEOUT";
      throw timeoutErr;
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

function parseNextLink(linkHeader) {
  if (!linkHeader || typeof linkHeader !== "string") return null;
  const parts = linkHeader.split(",");
  for (const part of parts) {
    const match = part.match(/<([^>]+)>\s*;\s*rel="next"/i);
    if (match && match[1]) {
      try {
        const parsed = new URL(match[1]);
        if (parsed.origin === GITHUB_API_BASE) {
          return parsed.href;
        }
      } catch {
        return null;
      }
    }
  }
  return null;
}

export async function getConfiguredUsername() {
  const envDefault = isValidGitHubUsername(ENV.GITHUB_USERNAME)
    ? ENV.GITHUB_USERNAME.trim()
    : "naresh043";
  if (!isDbReady()) {
    return envDefault;
  }
  try {
    const cfg = await GitHubConfig.findOne({ singletonKey: "primary" })
      .select("username")
      .lean();
    if (cfg?.username && isValidGitHubUsername(cfg.username)) {
      return cfg.username.trim();
    }
  } catch {
    // degrade gracefully to env default
  }
  return envDefault;
}

export async function loadFeaturedRepoRecords() {
  if (!isDbReady()) return [];
  try {
    return await FeaturedRepo.find()
      .select("-__v")
      .sort({ displayOrder: 1, repoName: 1 })
      .lean();
  } catch {
    return [];
  }
}

function normalizeProfile(raw) {
  return {
    login: raw.login,
    name: raw.name || raw.login,
    avatarUrl: sanitizeHttpUrl(raw.avatar_url),
    bio: raw.bio || "",
    htmlUrl: sanitizeHttpUrl(raw.html_url) || `https://github.com/${raw.login}`,
    blog: sanitizeHttpUrl(raw.blog),
    location: raw.location || "",
    company: raw.company || "",
    publicRepos: Number(raw.public_repos) || 0,
    publicGists: Number(raw.public_gists) || 0,
    followers: Number(raw.followers) || 0,
    following: Number(raw.following) || 0,
    createdAt: raw.created_at || null,
    updatedAt: raw.updated_at || null,
  };
}

function normalizeRepo(raw) {
  const owner = raw.owner?.login || "naresh043";
  return {
    id: raw.id,
    name: raw.name,
    fullName: raw.full_name || `${owner}/${raw.name}`,
    owner,
    description: raw.description || "",
    language: raw.language || null,
    stars: Number(raw.stargazers_count) || 0,
    forks: Number(raw.forks_count) || 0,
    openIssues: Number(raw.open_issues_count) || 0,
    watchers: Number(raw.watchers_count) || 0,
    sizeKb: Number(raw.size) || 0,
    createdAt: raw.created_at || null,
    updatedAt: raw.updated_at || null,
    pushedAt: raw.pushed_at || raw.updated_at || null,
    htmlUrl:
      sanitizeHttpUrl(raw.html_url) || `https://github.com/${owner}/${raw.name}`,
    homepage: sanitizeHttpUrl(raw.homepage),
    archived: Boolean(raw.archived),
    fork: Boolean(raw.fork),
    visibility: raw.visibility || (raw.private ? "private" : "public"),
    topics: Array.isArray(raw.topics) ? raw.topics : [],
    defaultBranch: raw.default_branch || "main",
    license: raw.license?.spdx_id || raw.license?.name || null,
  };
}

function normalizeEvent(raw) {
  const repoName = raw.repo?.name || "";
  const repoUrl = repoName ? sanitizeHttpUrl(`https://github.com/${repoName}`) : "";
  const payload = raw.payload || {};
  const type = raw.type || "Event";

  let actionLabel = "Public activity";
  let description = "";
  let resourceUrl = repoUrl;

  switch (type) {
    case "PushEvent": {
      const count =
        Number(payload.size) ||
        (Array.isArray(payload.commits) ? payload.commits.length : 0);
      const branch = String(payload.ref || "").replace(/^refs\/heads\//, "");
      actionLabel =
        count > 0
          ? `Pushed ${count} commit${count === 1 ? "" : "s"}`
          : "Pushed commits";
      const firstCommitMsg = payload.commits?.[0]?.message
        ?.split("\n")[0]
        ?.slice(0, 140);
      description = firstCommitMsg
        ? `${firstCommitMsg}${branch ? ` (${branch})` : ""}`
        : branch
          ? `Updated branch ${branch}`
          : "Updated repository commits";
      if (payload.head && repoUrl) {
        resourceUrl = sanitizeHttpUrl(`${repoUrl}/commit/${payload.head}`);
      }
      break;
    }
    case "CreateEvent": {
      const refType = payload.ref_type || "resource";
      actionLabel = `Created ${refType}`;
      description = payload.ref
        ? `Created ${refType} "${payload.ref}"`
        : `Created new ${refType}`;
      break;
    }
    case "DeleteEvent": {
      const refType = payload.ref_type || "ref";
      actionLabel = `Deleted ${refType}`;
      description = payload.ref
        ? `Deleted ${refType} "${payload.ref}"`
        : `Deleted ${refType}`;
      break;
    }
    case "PullRequestEvent": {
      const prAction = payload.action || "updated";
      actionLabel = `Pull request ${prAction}`;
      description = payload.pull_request?.title || `PR ${prAction}`;
      resourceUrl =
        sanitizeHttpUrl(payload.pull_request?.html_url) || repoUrl;
      break;
    }
    case "PullRequestReviewEvent": {
      actionLabel = "Reviewed pull request";
      description = payload.pull_request?.title || "Submitted PR review";
      resourceUrl =
        sanitizeHttpUrl(payload.review?.html_url) ||
        sanitizeHttpUrl(payload.pull_request?.html_url) ||
        repoUrl;
      break;
    }
    case "IssuesEvent": {
      const issueAction = payload.action || "updated";
      actionLabel = `Issue ${issueAction}`;
      description = payload.issue?.title || `Issue ${issueAction}`;
      resourceUrl = sanitizeHttpUrl(payload.issue?.html_url) || repoUrl;
      break;
    }
    case "IssueCommentEvent": {
      actionLabel = "Commented on issue";
      description = payload.issue?.title || "Posted an issue comment";
      resourceUrl =
        sanitizeHttpUrl(payload.comment?.html_url) ||
        sanitizeHttpUrl(payload.issue?.html_url) ||
        repoUrl;
      break;
    }
    case "ReleaseEvent": {
      const releaseAction = payload.action || "published";
      actionLabel = `Release ${releaseAction}`;
      description =
        payload.release?.name ||
        payload.release?.tag_name ||
        `Release ${releaseAction}`;
      resourceUrl = sanitizeHttpUrl(payload.release?.html_url) || repoUrl;
      break;
    }
    case "WatchEvent": {
      actionLabel = "Starred repository";
      description = `Starred ${repoName || "a repository"}`;
      break;
    }
    case "ForkEvent": {
      actionLabel = "Forked repository";
      description = payload.forkee?.full_name
        ? `Forked to ${payload.forkee.full_name}`
        : `Forked ${repoName}`;
      resourceUrl = sanitizeHttpUrl(payload.forkee?.html_url) || repoUrl;
      break;
    }
    case "PublicEvent": {
      actionLabel = "Made repository public";
      description = `${repoName} is now open source`;
      break;
    }
    default: {
      actionLabel = type.replace(/Event$/, "");
      description = `Activity in ${repoName || "GitHub"}`;
    }
  }

  return {
    id: String(raw.id),
    type,
    actionLabel,
    repoName,
    description,
    url: resourceUrl,
    createdAt: raw.created_at || null,
  };
}

export function buildLanguageCountDistribution(repos) {
  const counts = new Map();
  let reposWithLanguage = 0;
  let excludedWithoutLanguage = 0;

  for (const repo of repos) {
    if (repo.fork) continue;
    if (!repo.language) {
      excludedWithoutLanguage += 1;
      continue;
    }
    reposWithLanguage += 1;
    counts.set(repo.language, (counts.get(repo.language) || 0) + 1);
  }

  const languages = Array.from(counts.entries())
    .map(([name, count]) => ({
      name,
      count,
      percentage:
        reposWithLanguage > 0
          ? Number(((count / reposWithLanguage) * 100).toFixed(1))
          : 0,
    }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));

  return {
    method: "repo-count",
    label: "Primary language by repository count (non-fork repos)",
    totalReposCounted: reposWithLanguage,
    excludedWithoutLanguage,
    languages,
  };
}

export function overlayFeaturedMetadata(repos, featuredRecords = []) {
  const byRepoId = new Map();
  const byRepoKey = new Map();

  for (const rec of featuredRecords) {
    if (rec.githubRepoId) {
      byRepoId.set(Number(rec.githubRepoId), rec);
    }
    const key = String(
      rec.repoKey || `${rec.owner}/${rec.repoName}`
    ).toLowerCase();
    byRepoKey.set(key, rec);
  }

  const matchedRecordIds = new Set();

  const merged = repos.map((repo) => {
    const key = String(repo.fullName || `${repo.owner}/${repo.name}`).toLowerCase();
    const rec = byRepoId.get(Number(repo.id)) || byRepoKey.get(key) || null;
    if (rec) {
      matchedRecordIds.add(String(rec._id || rec.repoKey));
    }
    return {
      ...repo,
      isFeatured: Boolean(rec?.isFeatured),
      isVisible: rec ? rec.isVisible !== false : true,
      displayOrder: rec?.displayOrder ?? 9999,
      customLabel: rec?.customLabel || "",
      customDescription: rec?.customDescription || "",
      renamedFrom:
        rec &&
        rec.repoKey &&
        rec.repoKey.toLowerCase() !== key
          ? rec.repoName
          : null,
    };
  });

  const unavailableFeatured = featuredRecords
    .filter((rec) => !matchedRecordIds.has(String(rec._id || rec.repoKey)))
    .map((rec) => ({
      owner: rec.owner,
      repoName: rec.repoName,
      repoKey: rec.repoKey,
      githubRepoId: rec.githubRepoId || null,
      isFeatured: Boolean(rec.isFeatured),
      isVisible: rec.isVisible !== false,
      displayOrder: rec.displayOrder ?? 0,
      customLabel: rec.customLabel || "",
      customDescription: rec.customDescription || "",
      status: "unavailable",
    }));

  return { merged, unavailableFeatured };
}

export function resolveDateRange(range = "last12m", now = new Date()) {
  const todayUtc = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 23, 59, 59, 999)
  );
  const year = now.getUTCFullYear();

  if (range === "currentYear") {
    const from = new Date(Date.UTC(year, 0, 1, 0, 0, 0, 0));
    return {
      range: "currentYear",
      label: `Current year (${year})`,
      from: from.toISOString(),
      to: todayUtc.toISOString(),
    };
  }

  if (range === "previousYear") {
    const prev = year - 1;
    const from = new Date(Date.UTC(prev, 0, 1, 0, 0, 0, 0));
    const to = new Date(Date.UTC(prev, 11, 31, 23, 59, 59, 999));
    return {
      range: "previousYear",
      label: `Previous year (${prev})`,
      from: from.toISOString(),
      to: to.toISOString(),
    };
  }

  // Rolling last 12 months (365 days ending today UTC)
  const from = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - 364, 0, 0, 0, 0)
  );
  return {
    range: "last12m",
    label: "Last 12 months",
    from: from.toISOString(),
    to: todayUtc.toISOString(),
  };
}

export function calculateContributionStreaks(weeks = [], now = new Date()) {
  const days = [];
  for (const week of weeks) {
    if (Array.isArray(week?.contributionDays)) {
      for (const day of week.contributionDays) {
        if (day?.date) {
          days.push({
            date: String(day.date),
            count: Number(day.contributionCount) || 0,
          });
        }
      }
    }
  }

  days.sort((a, b) => a.date.localeCompare(b.date));
  const todayIso = now.toISOString().slice(0, 10);

  let longestStreak = 0;
  let running = 0;
  let activeDays = 0;

  for (const day of days) {
    if (day.date > todayIso) continue;
    if (day.count > 0) {
      activeDays += 1;
      running += 1;
      if (running > longestStreak) longestStreak = running;
    } else {
      running = 0;
    }
  }

  // Current streak: include days up to today; if today is 0, allow streak ending yesterday
  const eligible = days.filter((d) => d.date <= todayIso);
  let currentStreak = 0;
  if (eligible.length > 0) {
    let idx = eligible.length - 1;
    if (eligible[idx].date === todayIso && eligible[idx].count === 0) {
      idx -= 1;
    }
    while (idx >= 0 && eligible[idx].count > 0) {
      currentStreak += 1;
      idx -= 1;
    }
  }

  return { currentStreak, longestStreak, activeDays };
}

function mapContributionLevel(levelStr) {
  switch (levelStr) {
    case "FIRST_QUARTILE":
      return 1;
    case "SECOND_QUARTILE":
      return 2;
    case "THIRD_QUARTILE":
      return 3;
    case "FOURTH_QUARTILE":
      return 4;
    default:
      return 0;
  }
}

export async function getGitHubProfile(usernameOverride) {
  const username = usernameOverride || (await getConfiguredUsername());
  const key = `github:profile:${username.toLowerCase()}`;

  const result = await cache.remember(key, TTL.profile, async () => {
    const res = await githubFetch(
      `${GITHUB_API_BASE}/users/${encodeURIComponent(username)}`
    );
    const json = await res.json();
    return normalizeProfile(json);
  });

  return {
    profile: result.data,
    username,
    fetchedAt: result.fetchedAt,
    cacheHit: result.cacheHit,
    isStale: result.isStale,
    staleReason: result.staleReason || null,
    rateLimit: lastRateLimit,
  };
}

export async function getGitHubRawRepositories(usernameOverride) {
  const username = usernameOverride || (await getConfiguredUsername());
  const key = `github:repos:${username.toLowerCase()}`;

  return cache.remember(key, TTL.repos, async () => {
    const all = [];
    let nextUrl = `${GITHUB_API_BASE}/users/${encodeURIComponent(
      username
    )}/repos?per_page=100&sort=updated&type=owner`;
    let pageCount = 0;

    while (nextUrl && pageCount < MAX_REPO_PAGES) {
      pageCount += 1;
      const res = await githubFetch(nextUrl);
      const page = await res.json();
      if (!Array.isArray(page)) break;
      all.push(...page.map(normalizeRepo));
      nextUrl = parseNextLink(res.headers.get("link"));
    }

    return all;
  });
}

async function getLanguageBytesDistribution(username, repos, featuredSet) {
  const candidates = repos
    .filter((r) => !r.fork && !r.archived)
    .sort((a, b) => {
      const aFeat = featuredSet.has(a.fullName.toLowerCase()) ? 0 : 1;
      const bFeat = featuredSet.has(b.fullName.toLowerCase()) ? 0 : 1;
      if (aFeat !== bFeat) return aFeat - bFeat;
      return String(b.pushedAt || "").localeCompare(String(a.pushedAt || ""));
    });

  const sample = candidates.slice(0, MAX_LANGUAGE_SAMPLE_REPOS);
  const totalPublicNonForkRepos = repos.filter((r) => !r.fork).length;

  if (sample.length === 0) {
    return {
      available: false,
      method: "bytes",
      reason: "No non-fork active repositories available to sample.",
      sampledRepoCount: 0,
      totalPublicNonForkRepos,
      excludedRepos: totalPublicNonForkRepos,
      totalBytes: 0,
      languages: [],
    };
  }

  // Avoid burning the last unauthenticated requests on byte histograms
  const minRemaining = ENV.GITHUB_TOKEN ? 25 : 20;
  if (
    lastRateLimit?.remaining !== null &&
    lastRateLimit?.remaining !== undefined &&
    lastRateLimit.remaining < minRemaining
  ) {
    return {
      available: false,
      method: "bytes",
      reason:
        "Skipped language-byte sampling to preserve remaining GitHub API rate limit.",
      sampledRepoCount: 0,
      totalPublicNonForkRepos,
      excludedRepos: totalPublicNonForkRepos,
      totalBytes: 0,
      languages: [],
    };
  }

  const key = `github:langbytes:${username.toLowerCase()}:${sample
    .map((r) => r.name)
    .sort()
    .join(",")}`;

  try {
    const result = await cache.remember(key, TTL.languages, async () => {
      const byteTotals = new Map();
      let sampledSuccess = 0;
      let cursor = 0;

      async function worker() {
        while (cursor < sample.length) {
          const current = sample[cursor];
          cursor += 1;
          try {
            const res = await githubFetch(
              `${GITHUB_API_BASE}/repos/${encodeURIComponent(
                current.owner
              )}/${encodeURIComponent(current.name)}/languages`
            );
            const langMap = await res.json();
            if (langMap && typeof langMap === "object") {
              let hasAny = false;
              for (const [lang, bytes] of Object.entries(langMap)) {
                const n = Number(bytes) || 0;
                if (n > 0) {
                  hasAny = true;
                  byteTotals.set(lang, (byteTotals.get(lang) || 0) + n);
                }
              }
              if (hasAny) sampledSuccess += 1;
            }
          } catch {
            // Exclude unavailable repos rather than failing the whole summary
          }
        }
      }

      const workers = Array.from(
        { length: Math.min(LANGUAGE_CONCURRENCY, sample.length) },
        () => worker()
      );
      await Promise.all(workers);

      const totalBytes = Array.from(byteTotals.values()).reduce(
        (sum, n) => sum + n,
        0
      );

      if (totalBytes === 0) {
        return {
          available: false,
          method: "bytes",
          reason: "Language-byte statistics unavailable for sampled repositories.",
          sampledRepoCount: sampledSuccess,
          totalPublicNonForkRepos,
          excludedRepos: Math.max(0, totalPublicNonForkRepos - sampledSuccess),
          totalBytes: 0,
          languages: [],
        };
      }

      const languages = Array.from(byteTotals.entries())
        .map(([name, bytes]) => ({
          name,
          bytes,
          percentage: Number(((bytes / totalBytes) * 100).toFixed(1)),
        }))
        .sort((a, b) => b.bytes - a.bytes || a.name.localeCompare(b.name));

      return {
        available: true,
        method: "bytes",
        label: `Code bytes across ${sampledSuccess} of ${totalPublicNonForkRepos} non-fork public repositories`,
        sampledRepoCount: sampledSuccess,
        totalPublicNonForkRepos,
        excludedRepos: Math.max(0, totalPublicNonForkRepos - sampledSuccess),
        totalBytes,
        languages,
      };
    });

    return {
      ...result.data,
      fetchedAt: result.fetchedAt,
      isStale: result.isStale,
    };
  } catch {
    return {
      available: false,
      method: "bytes",
      reason: "Unable to fetch repository language-byte statistics right now.",
      sampledRepoCount: 0,
      totalPublicNonForkRepos,
      excludedRepos: totalPublicNonForkRepos,
      totalBytes: 0,
      languages: [],
    };
  }
}

export async function getGitHubRepositories({
  includeHidden = false,
  includeLanguages = false,
} = {}) {
  const username = await getConfiguredUsername();
  const [repoResult, featuredRecords] = await Promise.all([
    getGitHubRawRepositories(username),
    loadFeaturedRepoRecords(),
  ]);

  const { merged, unavailableFeatured } = overlayFeaturedMetadata(
    repoResult.data,
    featuredRecords
  );

  const visibleRepos = includeHidden
    ? merged
    : merged.filter((r) => r.isVisible !== false);

  const featuredRepos = visibleRepos
    .filter((r) => r.isFeatured)
    .sort(
      (a, b) =>
        a.displayOrder - b.displayOrder ||
        String(b.pushedAt || "").localeCompare(String(a.pushedAt || ""))
    );

  const repoCountDistribution = buildLanguageCountDistribution(visibleRepos);
  const featuredKeySet = new Set(
    featuredRepos.map((r) => r.fullName.toLowerCase())
  );
  const byteDistribution = includeLanguages
    ? await getLanguageBytesDistribution(username, visibleRepos, featuredKeySet)
    : null;

  return {
    username,
    repositories: visibleRepos,
    featuredRepositories: featuredRepos,
    unavailableFeatured: includeHidden ? unavailableFeatured : undefined,
    totalCount: visibleRepos.length,
    nonForkCount: visibleRepos.filter((r) => !r.fork).length,
    repoCountDistribution,
    byteDistribution,
    fetchedAt: repoResult.fetchedAt,
    cacheHit: repoResult.cacheHit,
    isStale: repoResult.isStale,
    staleReason: repoResult.staleReason || null,
    rateLimit: lastRateLimit,
  };
}

export async function getGitHubContributions(range = "last12m") {
  const username = await getConfiguredUsername();
  const period = resolveDateRange(range);

  if (!ENV.GITHUB_TOKEN) {
    return {
      username,
      available: false,
      source: "unavailable",
      reason: "missing_token",
      isComplete: false,
      message:
        "The official GitHub contribution calendar requires a server-side GITHUB_TOKEN with read-only GraphQL access. Unauthenticated REST endpoints do not provide complete contribution history.",
      range: period.range,
      label: period.label,
      from: period.from,
      to: period.to,
      totalContributions: null,
      currentStreak: null,
      longestStreak: null,
      activeDays: null,
      weeks: [],
      fetchedAt: new Date().toISOString(),
      cacheHit: false,
      isStale: false,
      rateLimit: lastRateLimit,
    };
  }

  const key = `github:contributions:${username.toLowerCase()}:${period.range}`;
  const query = `
    query ($login: String!, $from: DateTime!, $to: DateTime!) {
      user(login: $login) {
        contributionsCollection(from: $from, to: $to) {
          contributionCalendar {
            totalContributions
            weeks {
              firstDay
              contributionDays {
                date
                contributionCount
                contributionLevel
                weekday
              }
            }
          }
        }
      }
    }
  `;

  const result = await cache.remember(key, TTL.contributions, async () => {
    const res = await githubFetch(GITHUB_GRAPHQL_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        query,
        variables: {
          login: username,
          from: period.from,
          to: period.to,
        },
      }),
    });
    const json = await res.json();
    if (Array.isArray(json?.errors) && json.errors.length > 0) {
      const err = new Error(
        json.errors[0]?.message || "GitHub GraphQL query returned an error."
      );
      err.statusCode = 502;
      err.code = "GITHUB_GRAPHQL_ERROR";
      throw err;
    }

    const calendar =
      json?.data?.user?.contributionsCollection?.contributionCalendar;
    if (!calendar) {
      const err = new Error("Contribution calendar not found for user.");
      err.statusCode = 404;
      err.code = "GITHUB_NOT_FOUND";
      throw err;
    }

    const weeks = (calendar.weeks || []).map((w) => ({
      firstDay: w.firstDay || null,
      days: (w.contributionDays || []).map((d) => ({
        date: d.date,
        count: Number(d.contributionCount) || 0,
        level: mapContributionLevel(d.contributionLevel),
        weekday: Number(d.weekday) || 0,
      })),
    }));

    const streaks = calculateContributionStreaks(calendar.weeks || []);

    return {
      totalContributions: Number(calendar.totalContributions) || 0,
      currentStreak: streaks.currentStreak,
      longestStreak: streaks.longestStreak,
      activeDays: streaks.activeDays,
      weeks,
    };
  });

  return {
    username,
    available: true,
    source: "github-graphql",
    isComplete: true,
    range: period.range,
    label: period.label,
    from: period.from,
    to: period.to,
    ...result.data,
    fetchedAt: result.fetchedAt,
    cacheHit: result.cacheHit,
    isStale: result.isStale,
    staleReason: result.staleReason || null,
    rateLimit: lastRateLimit,
  };
}

export async function getGitHubActivity({ page = 1, limit = 15 } = {}) {
  const username = await getConfiguredUsername();
  const safePage = Math.max(1, Math.min(3, Number(page) || 1));
  const safeLimit = Math.max(1, Math.min(30, Number(limit) || 15));
  const key = `github:activity:${username.toLowerCase()}:p${safePage}`;

  const result = await cache.remember(key, TTL.activity, async () => {
    const res = await githubFetch(
      `${GITHUB_API_BASE}/users/${encodeURIComponent(
        username
      )}/events/public?per_page=30&page=${safePage}`
    );
    const json = await res.json();
    if (!Array.isArray(json)) return [];
    return json.map(normalizeEvent);
  });

  const events = result.data.slice(0, safeLimit);

  return {
    username,
    events,
    page: safePage,
    hasMore: result.data.length === 30 && safePage < 3,
    totalReturnedInPage: result.data.length,
    retentionNote:
      "GitHub public events API retains recent public activity only (typically up to 90 days / 300 events) and is cached periodically.",
    fetchedAt: result.fetchedAt,
    cacheHit: result.cacheHit,
    isStale: result.isStale,
    staleReason: result.staleReason || null,
    rateLimit: lastRateLimit,
  };
}

export async function getGitHubSummary(range = "last12m") {
  const username = await getConfiguredUsername();
  const [profileRes, reposRes, contribRes, activityRes] =
    await Promise.allSettled([
      getGitHubProfile(username),
      getGitHubRepositories({ includeHidden: false, includeLanguages: true }),
      getGitHubContributions(range),
      getGitHubActivity({ page: 1, limit: 10 }),
    ]);

  const errors = {};
  const profile =
    profileRes.status === "fulfilled" ? profileRes.value : null;
  if (profileRes.status === "rejected") {
    errors.profile = profileRes.reason?.message || "Profile unavailable";
  }

  const repos = reposRes.status === "fulfilled" ? reposRes.value : null;
  if (reposRes.status === "rejected") {
    errors.repositories =
      reposRes.reason?.message || "Repositories unavailable";
  }

  const contributions =
    contribRes.status === "fulfilled" ? contribRes.value : null;
  if (contribRes.status === "rejected") {
    errors.contributions =
      contribRes.reason?.message || "Contributions unavailable";
  }

  const activity =
    activityRes.status === "fulfilled" ? activityRes.value : null;
  if (activityRes.status === "rejected") {
    errors.activity = activityRes.reason?.message || "Activity unavailable";
  }

  const visibleRepos = repos?.repositories || [];
  const totalStars = visibleRepos.reduce((sum, r) => sum + (r.stars || 0), 0);
  const totalForks = visibleRepos.reduce((sum, r) => sum + (r.forks || 0), 0);

  const isPartial =
    Object.keys(errors).length > 0 || contributions?.available === false;
  const isStale = Boolean(
    profile?.isStale ||
      repos?.isStale ||
      contributions?.isStale ||
      activity?.isStale
  );

  return {
    username,
    profile: profile?.profile || null,
    stats: {
      publicRepos:
        profile?.profile?.publicRepos ?? repos?.totalCount ?? null,
      visibleRepos: repos ? repos.totalCount : null,
      nonForkRepos: repos ? repos.nonForkCount : null,
      totalStars: repos ? totalStars : null,
      totalForks: repos ? totalForks : null,
      followers: profile?.profile?.followers ?? null,
      following: profile?.profile?.following ?? null,
      featuredCount: repos ? repos.featuredRepositories.length : null,
      recentEventsCount: activity ? activity.events.length : null,
      contributionsTotal: contributions?.available
        ? contributions.totalContributions
        : null,
    },
    featuredRepositories: repos?.featuredRepositories || [],
    languageDistribution: {
      bytes: repos?.byteDistribution || null,
      repoCount: repos?.repoCountDistribution || null,
    },
    contributions,
    recentActivity: activity?.events || [],
    fetchedAt: new Date().toISOString(),
    timestamps: {
      profile: profile?.fetchedAt || null,
      repositories: repos?.fetchedAt || null,
      contributions: contributions?.fetchedAt || null,
      activity: activity?.fetchedAt || null,
    },
    isPartial,
    isStale,
    errors,
    rateLimit: lastRateLimit,
  };
}

export function invalidateGitHubCache() {
  const removed = cache.invalidate("github:");
  return { removed, clearedAt: new Date().toISOString() };
}

export function getGitHubCacheStats() {
  return {
    tokenConfigured: Boolean(ENV.GITHUB_TOKEN),
    rateLimit: lastRateLimit,
    cache: cache.getStats(),
  };
}
