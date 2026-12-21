const DEFAULT_MAX_ENTRIES = 60;

/**
 * Small dependency-free TTL cache with single-flight promise deduplication
 * and stale-while-error fallback for PUBLIC non-sensitive external responses.
 */
export function createMemoryCache({ maxEntries = DEFAULT_MAX_ENTRIES } = {}) {
  const store = new Map();
  const inflight = new Map();

  function evictIfNeeded() {
    if (store.size < maxEntries) return;
    const oldestKey = store.keys().next().value;
    if (oldestKey !== undefined) {
      store.delete(oldestKey);
    }
  }

  function get(key) {
    const entry = store.get(key);
    if (!entry) return null;
    const now = Date.now();
    return {
      data: entry.data,
      fetchedAt: entry.fetchedAt,
      expiresAt: entry.expiresAt,
      isExpired: now >= entry.expiresAt,
    };
  }

  function set(key, data, ttlMs) {
    const now = Date.now();
    if (store.has(key)) {
      store.delete(key);
    } else {
      evictIfNeeded();
    }
    const entry = {
      data,
      fetchedAt: new Date(now).toISOString(),
      expiresAt: now + Math.max(1000, ttlMs),
    };
    store.set(key, entry);
    return entry;
  }

  async function remember(key, ttlMs, loader) {
    const cached = get(key);
    if (cached && !cached.isExpired) {
      return {
        data: cached.data,
        fetchedAt: cached.fetchedAt,
        expiresAt: new Date(cached.expiresAt).toISOString(),
        cacheHit: true,
        isStale: false,
      };
    }

    if (inflight.has(key)) {
      return inflight.get(key);
    }

    const promise = (async () => {
      try {
        const freshData = await loader();
        const saved = set(key, freshData, ttlMs);
        return {
          data: saved.data,
          fetchedAt: saved.fetchedAt,
          expiresAt: new Date(saved.expiresAt).toISOString(),
          cacheHit: false,
          isStale: false,
        };
      } catch (err) {
        if (cached) {
          return {
            data: cached.data,
            fetchedAt: cached.fetchedAt,
            expiresAt: new Date(cached.expiresAt).toISOString(),
            cacheHit: true,
            isStale: true,
            staleReason: err?.message || "Upstream request failed",
          };
        }
        throw err;
      } finally {
        inflight.delete(key);
      }
    })();

    inflight.set(key, promise);
    return promise;
  }

  function invalidate(prefix = "") {
    if (!prefix) {
      const removed = store.size;
      store.clear();
      return removed;
    }
    let removed = 0;
    for (const key of store.keys()) {
      if (key.startsWith(prefix)) {
        store.delete(key);
        removed += 1;
      }
    }
    return removed;
  }

  function getStats() {
    const now = Date.now();
    const entries = [];
    for (const [key, entry] of store.entries()) {
      entries.push({
        key,
        fetchedAt: entry.fetchedAt,
        expiresAt: new Date(entry.expiresAt).toISOString(),
        expired: now >= entry.expiresAt,
      });
    }
    return {
      size: store.size,
      maxEntries,
      entries,
    };
  }

  return {
    get,
    set,
    remember,
    invalidate,
    getStats,
  };
}
