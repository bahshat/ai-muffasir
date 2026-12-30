const PREFIX = 'ai_muffasir_v1_';
const DEFAULT_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days
const memoryCache = new Map();

/**
 * Pure helper to build a namespaced cache key.
 */
export const buildCacheKey = (namespace, id) => `${PREFIX}${namespace}_${id}`;

/**
 * Pure helper to verify whether a cached entry is still fresh.
 */
export const isEntryFresh = (entry, now = Date.now()) => {
  if (!entry || typeof entry !== 'object') return false;
  return now - entry.timestamp < entry.ttl;
};

/**
 * Retrieves cached data from fast memory first, then localStorage.
 */
export function getCached(key) {
  if (memoryCache.has(key)) {
    const memEntry = memoryCache.get(key);
    if (isEntryFresh(memEntry)) return memEntry.data;
    memoryCache.delete(key);
  }

  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;

    const parsed = JSON.parse(raw);
    if (isEntryFresh(parsed)) {
      memoryCache.set(key, parsed);
      return parsed.data;
    }
    localStorage.removeItem(key);
  } catch (err) {
    console.warn('Cache read failed:', err);
  }
  return null;
}

/**
 * Saves data to both memory and localStorage with TTL metadata.
 */
export function setCached(key, data, ttl = DEFAULT_TTL_MS) {
  const entry = {
    data,
    timestamp: Date.now(),
    ttl,
  };
  memoryCache.set(key, entry);

  try {
    localStorage.setItem(key, JSON.stringify(entry));
  } catch (err) {
    console.warn('LocalStorage quota reached; using memory cache only.', err);
  }
  return data;
}

/**
 * Cache-first wrapper: returns cached value or executes fetcherFn and caches result.
 */
export async function withCache(key, fetcherFn, ttl = DEFAULT_TTL_MS) {
  const cached = getCached(key);
  if (cached !== null) {
    return { data: cached, fromCache: true };
  }
  const freshData = await fetcherFn();
  setCached(key, freshData, ttl);
  return { data: freshData, fromCache: false };
}
