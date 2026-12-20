/**
 * Business values fixed by the SRS (Group 2, v1.0) and the Agile Product Specification.
 * ONE source of truth: import from '@terminallink/shared', never retype these numbers.
 *
 * NFR-8.1: radii, freshness period, photo size and rate limits must be configurable without
 * changing code. These are the DEFAULTS; the API may override them from environment variables
 * and send the effective values to the browser in the directory response (see docs/api-reference.md).
 */

/** Addis Ababa bounding box (SRS Table 3.20). Coordinates are stored with 6 decimal places. */
export const ADDIS_ABABA_BBOX = Object.freeze({
  minLat: 8.83,
  maxLat: 9.1,
  minLng: 38.65,
  maxLng: 38.91,
});
export const COORDINATE_DECIMALS = 6;

/** Where the map opens before a position is known (FR4: centre on the pilot area). */
export const MAP_DEFAULT_CENTER = Object.freeze({ lat: 9.02, lng: 38.76 });
export const MAP_DEFAULT_ZOOM = 13;

/** Terminal locator (FR2, FR3, FR4, US-02). */
export const NEARBY_RADIUS_M = 2000;
export const WIDENED_RADIUS_M = 5000;
export const FALLBACK_NEAREST_COUNT = 3;
export const GEOLOCATION_TIMEOUT_MS = 10_000;

/** Search (FR5, FR6, FR10, US-04, US-05). */
export const SEARCH_MIN_CHARS = 2;
export const SEARCH_MAX_SUGGESTIONS = 8;
export const SEARCH_DEBOUNCE_MS = 150; // suggestions must appear within 300 ms (NFR-5.3)
export const PLACE_SEARCH_RADIUS_M = 2000;
export const CLOSED_ALTERNATIVES_COUNT = 3;

/** Freshness (FR8, FR31, NFR-1.5, US-03). */
export const FRESHNESS_DAYS = 90;

/** Field lengths (SRS Table 3.20, FR26). */
export const NAME_MAX_LENGTH = 80;
export const LOCATION_DESCRIPTION_MAX_LENGTH = 300;
export const BOARDING_NOTE_MAX_LENGTH = 120;

/** Public directory endpoint (T-2.4, NFR-5.5). The size budget applies to the gzip-compressed response. */
export const DIRECTORY_MAX_BYTES = 100 * 1024;
export const DIRECTORY_CACHE_SECONDS = 300;

/** Photos (FR15, FR18, T-3.2). */
export const PHOTO_MAX_BYTES = 5 * 1024 * 1024;
export const PHOTO_MAX_EDGE_PX = 1600;
export const PHOTO_ALLOWED_TYPES = Object.freeze(['image/jpeg', 'image/png']);
/** Photos the editor uploads with one Save (T-1.3). Each is still one request to the API. */
export const PHOTO_MAX_FILES_PER_SAVE = 10;

/** Administrator accounts (NFR-10.3, NFR-10.4, NFR-10.5, T-1.4). */
export const ADMIN_PASSWORD_MIN_LENGTH = 10;
export const ADMIN_SESSION_IDLE_MINUTES = 30;
export const SIGN_IN_MAX_FAILED_ATTEMPTS = 5;
export const SIGN_IN_ATTEMPT_WINDOW_MINUTES = 15;
export const SIGN_IN_LOCK_MINUTES = 30;

/** Text shown with every map view (FR11). The translated wording lives in the i18n files. */
export const OSM_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';
export const TILE_ATTRIBUTION = '<a href="https://openfreemap.org">OpenFreeMap</a>';
