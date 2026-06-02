interface CacheEntry<T> {
  data: T;
  expiresAt: number;   // Unix timestamp (ms)
}

export function getCached<T>(key: string): T | null {
  try {
    const raw = sessionStorage.getItem(key);
    if (!raw) return null;
    const entry: CacheEntry<T> = JSON.parse(raw);
    if (Date.now() > entry.expiresAt) {
      sessionStorage.removeItem(key);
      return null;
    }
    return entry.data;
  } catch {
    return null;
  }
}

export function setCache<T>(key: string, data: T, ttlMs: number): void {
  try {
    const entry: CacheEntry<T> = { data, expiresAt: Date.now() + ttlMs };
    sessionStorage.setItem(key, JSON.stringify(entry));
  } catch (e) {
    console.warn("[Cache] sessionStorage write failed:", e);
  }
}

export function clearCache(key: string): void {
  try {
    sessionStorage.removeItem(key);
  } catch {}
}
