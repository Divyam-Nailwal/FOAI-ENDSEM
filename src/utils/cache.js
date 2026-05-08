const DEFAULT_TTL = 15 * 60 * 1000; // 15 minutes

/**
 * Get cached data from localStorage.
 * @returns parsed data or null if expired/missing.
 */
export function getCachedData(key) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const { data, expiry } = JSON.parse(raw);
    if (Date.now() > expiry) {
      localStorage.removeItem(key);
      return null;
    }
    return data;
  } catch {
    localStorage.removeItem(key);
    return null;
  }
}

/**
 * Set data in localStorage with TTL.
 */
export function setCachedData(key, data, ttl = DEFAULT_TTL) {
  try {
    const entry = {
      data,
      expiry: Date.now() + ttl,
    };
    localStorage.setItem(key, JSON.stringify(entry));
  } catch {
    // localStorage full or unavailable
  }
}

/**
 * Remove cached data.
 */
export function removeCachedData(key) {
  try {
    localStorage.removeItem(key);
  } catch {
    // ignore
  }
}
