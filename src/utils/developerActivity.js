import { getSafeHref } from "./safeUrl";

export const LINKEDIN_CATEGORIES = [
  "Professional Achievement",
  "Project Launch",
  "Technical Learning",
  "Development Update",
  "Career Update",
  "Community Contribution",
];

export const GITHUB_PROFILE_URL = "https://github.com/naresh043";
export const LINKEDIN_PROFILE_URL = "https://www.linkedin.com/in/nareshsanjeev";

export const LANGUAGE_COLORS = {
  JavaScript: "#f1e05a",
  TypeScript: "#3178c6",
  HTML: "#e34c26",
  CSS: "#a855f7",
  SCSS: "#c6538c",
  Python: "#3572A5",
  Java: "#b07219",
  "C++": "#f34b7d",
  C: "#8b949e",
  Shell: "#89e051",
  JSON: "#a3a3a3",
  Markdown: "#EAE4D5",
  EJS: "#a91e50",
  Vue: "#41b883",
  Dart: "#00B4AB",
  Go: "#00ADD8",
  Rust: "#dea584",
  SQL: "#e38c00",
};

export function getLanguageColor(language) {
  if (!language) return "#9ca3af";
  return LANGUAGE_COLORS[language] || "#E8470A";
}

/**
 * Accepts only valid http(s) URLs for external repo/demo/LinkedIn links.
 * Rejects relative paths, javascript:, data:, mailto:, and malformed URLs.
 */
export function getSafeExternalHttpUrl(rawUrl) {
  const safe = getSafeHref(rawUrl, "");
  if (!safe) return "";
  if (safe.startsWith("/")) return "";
  try {
    const parsed = new URL(safe);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return "";
    return parsed.href;
  } catch {
    return "";
  }
}

export function formatRelativeTime(isoString) {
  if (!isoString) return "Unknown date";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "Unknown date";

  const diffMs = Date.now() - date.getTime();
  const absSec = Math.round(Math.abs(diffMs) / 1000);
  const future = diffMs < 0;

  const format = (val, unit) => {
    const label = val === 1 ? unit : `${unit}s`;
    return future ? `in ${val} ${label}` : `${val} ${label} ago`;
  };

  if (absSec < 45) return "just now";
  if (absSec < 3600) return format(Math.round(absSec / 60), "min");
  if (absSec < 86400) return format(Math.round(absSec / 3600), "hr");
  if (absSec < 86400 * 30) return format(Math.round(absSec / 86400), "day");
  if (absSec < 86400 * 365) {
    return format(Math.round(absSec / (86400 * 30)), "mo");
  }
  return format(Math.round(absSec / (86400 * 365)), "yr");
}

export function formatAbsoluteDate(isoString, includeTime = false) {
  if (!isoString) return "";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "";
  const opts = includeTime
    ? {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }
    : {
        year: "numeric",
        month: "short",
        day: "numeric",
      };
  return date.toLocaleString("en-IN", opts);
}

export function formatBytes(bytes) {
  const n = Number(bytes) || 0;
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(2)} MB`;
}

export function isValidLinkedInUrlClient(rawUrl) {
  const safe = getSafeExternalHttpUrl(rawUrl);
  if (!safe) return false;
  try {
    const host = new URL(safe).hostname.toLowerCase();
    return (
      host === "linkedin.com" ||
      host.endsWith(".linkedin.com") ||
      host === "lnkd.in"
    );
  } catch {
    return false;
  }
}

export const CONTRIBUTION_LEVEL_META = [
  {
    level: 0,
    label: "None",
    bg: "#151515",
    border: "rgba(255,255,255,0.06)",
    symbol: "0",
  },
  {
    level: 1,
    label: "Low",
    bg: "#4a1c0a",
    border: "rgba(232,71,10,0.35)",
    symbol: "1",
  },
  {
    level: 2,
    label: "Moderate",
    bg: "#842f0d",
    border: "rgba(232,71,10,0.5)",
    symbol: "2",
  },
  {
    level: 3,
    label: "High",
    bg: "#bc3d0a",
    border: "rgba(232,71,10,0.7)",
    symbol: "3",
  },
  {
    level: 4,
    label: "Very High",
    bg: "#E8470A",
    border: "rgba(255,160,115,0.9)",
    symbol: "4",
  },
];
