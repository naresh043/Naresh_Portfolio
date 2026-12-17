import { trackAnalyticsHit } from "../services/api";

const HIT_PREFIX = "naresh_analytics_hit_";

export function trackSessionHit(entityType, entitySlug = "pdf") {
  const key = `${HIT_PREFIX}${entityType}_${entitySlug}`;
  try {
    if (entityType !== "resume" && sessionStorage.getItem(key)) {
      return;
    }
    sessionStorage.setItem(key, "1");
  } catch {
    // ignore sessionStorage errors
  }

  trackAnalyticsHit(entityType, entitySlug).catch(() => {
    // analytics is non-blocking
  });
}

export function getOrCreateVoterId() {
  const KEY = "naresh_voter_id";
  try {
    let id = localStorage.getItem(KEY);
    if (!id) {
      id =
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      localStorage.setItem(KEY, id);
    }
    return id;
  } catch {
    return "";
  }
}
