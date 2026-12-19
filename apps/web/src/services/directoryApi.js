/**
 * Public data for the passenger site. The directory request carries NO position: distances are
 * computed on the device (NFR-10.2, risk R1).
 */
import { apiRequest } from '../lib/apiClient.js';

/** @returns {Promise<{ generatedAt: string, settings: object, hubs: object[], terminals: object[], destinations: object[], places: object[] }>} */
export function fetchDirectory() {
  return apiRequest('/directory');
}

let directoryPromise = null;

/**
 * The directory, downloaded ONCE per page load and shared by the locator and search.
 * A failed download is forgotten so that "Try again" really tries again.
 */
export function loadDirectory() {
  directoryPromise ??= fetchDirectory().catch((error) => {
    directoryPromise = null;
    throw error;
  });
  return directoryPromise;
}

/** Test helper: forget the downloaded directory. */
export function resetDirectoryCache() {
  directoryPromise = null;
}

/** Public detail for the card (US-03). */
export function fetchTerminalDetail(terminalId) {
  return apiRequest(`/terminals/${encodeURIComponent(terminalId)}`);
}
