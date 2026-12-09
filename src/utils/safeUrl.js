const ALLOWED_PROTOCOLS = new Set(["http:", "https:", "mailto:", "tel:"]);

function hasControlCharsOrBackslash(value) {
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i);
    if (code < 32 || code === 127 || code === 92) {
      return true;
    }
  }
  return false;
}

/**
 * Validates external or root-relative URLs before rendering them in links or window.open.
 * Rejects dangerous protocols (javascript:, data:, vbscript:), backslashes, and protocol-relative redirects.
 */
export function getSafeHref(rawUrl, fallback = "") {
  if (typeof rawUrl !== "string") return fallback;
  const trimmed = rawUrl.trim();
  if (!trimmed || hasControlCharsOrBackslash(trimmed)) {
    return fallback;
  }

  // Allow safe single-slash internal paths like "/nareshresume.pdf"
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (ALLOWED_PROTOCOLS.has(parsed.protocol)) {
      return parsed.href;
    }
  } catch {
    return fallback;
  }

  return fallback;
}
