/**
 * Wrapper around the browser Geolocation API (FR1, FR4).
 *
 * Resolves { lat, lng, accuracy } or rejects with a LocationError whose `reason` is
 * 'denied' | 'unavailable' | 'timeout'. The position lives in memory only: it is never stored,
 * logged or sent anywhere (NFR-10.2, risk R1).
 */
import { GEOLOCATION_TIMEOUT_MS } from '@terminallink/shared';

export const LocationFailure = Object.freeze({
  Denied: 'denied',
  Unavailable: 'unavailable',
  Timeout: 'timeout',
});

/** GeolocationPositionError codes: 1 PERMISSION_DENIED, 2 POSITION_UNAVAILABLE, 3 TIMEOUT. */
const FAILURE_BY_CODE = {
  1: LocationFailure.Denied,
  2: LocationFailure.Unavailable,
  3: LocationFailure.Timeout,
};

export class LocationError extends Error {
  constructor(reason) {
    super(`Location ${reason}`);
    this.name = 'LocationError';
    this.reason = reason;
  }
}

/**
 * @param {{ geolocation?: Geolocation, timeoutMs?: number }} [options]  injectable for tests
 * @returns {Promise<{ lat: number, lng: number, accuracy: number }>}
 */
export function getCurrentPosition({
  geolocation = globalThis.navigator?.geolocation,
  timeoutMs = GEOLOCATION_TIMEOUT_MS,
} = {}) {
  return new Promise((resolve, reject) => {
    if (!geolocation) {
      reject(new LocationError(LocationFailure.Unavailable));
      return;
    }

    let settled = false;
    const settle = (callback, value) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      callback(value);
    };
    // Our own timer as well as the API's `timeout`: the API only starts counting after the user
    // answers the permission prompt, and some browsers never call back if the prompt is ignored.
    const timer = setTimeout(
      () => settle(reject, new LocationError(LocationFailure.Timeout)),
      timeoutMs,
    );

    geolocation.getCurrentPosition(
      ({ coords }) =>
        settle(resolve, { lat: coords.latitude, lng: coords.longitude, accuracy: coords.accuracy }),
      (error) =>
        settle(
          reject,
          new LocationError(FAILURE_BY_CODE[error?.code] ?? LocationFailure.Unavailable),
        ),
      { enableHighAccuracy: true, timeout: timeoutMs, maximumAge: 60_000 },
    );
  });
}
