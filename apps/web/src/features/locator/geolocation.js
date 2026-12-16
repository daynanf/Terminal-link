/**
 * Wrapper around the browser Geolocation API (FR1, FR4). Owner: T-2.3 (Fikiretsion Tasew).
 *
 * TODO(T-2.3): getCurrentPosition({ timeout: GEOLOCATION_TIMEOUT_MS }) returning a Promise that resolves
 * { lat, lng, accuracy } or rejects with a reason 'denied' | 'unavailable' | 'timeout'.
 * Do not ask for the position before the page has explained why (FR1: "to show taxi terminals near you").
 * The position is kept in memory only: no localStorage, no API call, no analytics (NFR-10.2).
 */
export function getCurrentPosition() {
  return Promise.reject(new Error('Not implemented: getCurrentPosition (T-2.3)'));
}
