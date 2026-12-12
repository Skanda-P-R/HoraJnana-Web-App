// Central API Configuration
export const API_BASE_URL = "https://dannyboiii.pythonanywhere.com/";
export const APP_YEAR = 26;
export const APP_MINOR_VERSION = 3;
export const FALLBACK_CACHE_VERSION = 47;
export const APP_VERSION = `${APP_YEAR}.${APP_MINOR_VERSION}.${FALLBACK_CACHE_VERSION}`;
export const DEFAULT_THEME = "green";
export const DEFAULT_THEME_MODE = "light";
export const DEFAULT_LANG = "en";
export const DEFAULT_CHART_STYLE = "south";
export const DEFAULT_DASHA_LEVEL = 3;
export const DEFAULT_AYANAMSA = "lahiri";

let resolvedVersionCache = null;
let resolvedVersionPromise = null;

export function getCachedAppVersion() {
  return resolvedVersionCache || APP_VERSION;
}

/**
 * Dynamically resolves `<year>.<minorversion>.<cacheVersionFromSw>` by reading
 * `CACHE_NAME` from `./sw.js` (falling back to Cache Storage keys offline).
 */
export async function getDynamicAppVersion() {
  if (resolvedVersionCache) return resolvedVersionCache;
  if (resolvedVersionPromise) return resolvedVersionPromise;

  resolvedVersionPromise = (async () => {
    let cacheNum = null;

    try {
      const res = await fetch('./sw.js', { cache: 'no-cache' });
      if (res.ok) {
        const text = await res.text();
        const match = text.match(/CACHE_NAME\s*=\s*['"][^'"]*-v(\d+)['"]/);
        if (match) {
          cacheNum = parseInt(match[1], 10);
        }
      }
    } catch (_) {
      // Offline or restricted context: fall through to Cache Storage check
    }

    if (cacheNum == null && typeof caches !== 'undefined') {
      try {
        const keys = await caches.keys();
        const nums = keys
          .map((k) => k.match(/-v(\d+)$/))
          .filter(Boolean)
          .map((m) => parseInt(m[1], 10));
        if (nums.length > 0) {
          cacheNum = Math.max(...nums);
        }
      } catch (_) {}
    }

    const finalCacheNum = Number.isFinite(cacheNum) ? cacheNum : FALLBACK_CACHE_VERSION;
    resolvedVersionCache = `${APP_YEAR}.${APP_MINOR_VERSION}.${finalCacheNum}`;
    return resolvedVersionCache;
  })();

  return resolvedVersionPromise;
}
