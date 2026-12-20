import { isApiConfigured, trackAnalyticsHit } from "../services/api";

const HIT_PREFIX = "naresh_analytics_hit_";
const inFlightHits = new Set();

export function trackSessionHit(entityType, entitySlug = "pdf") {
  if (!isApiConfigured()) return;

  const key = `${HIT_PREFIX}${entityType}_${entitySlug}`;
  if (inFlightHits.has(key)) return;

  if (entityType !== "resume") {
    try {
      if (sessionStorage.getItem(key)) {
        return;
      }
    } catch {
      // ignore sessionStorage errors
    }
  }

  inFlightHits.add(key);
  trackAnalyticsHit(entityType, entitySlug)
    .then(() => {
      if (entityType !== "resume") {
        try {
          sessionStorage.setItem(key, "1");
        } catch {
          // ignore sessionStorage errors
        }
      }
    })
    .catch(() => {
      // analytics is non-blocking; allow retry on next mount after transient failure
    })
    .finally(() => {
      inFlightHits.delete(key);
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
