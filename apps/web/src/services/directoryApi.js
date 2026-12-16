/**
 * Loads the public directory (terminals, destinations, places, hubs, settings) ONCE per page load.
 * The request carries NO position: distances are computed on the device (NFR-10.2, risk R1).
 * Owner: T-2.3 (Fikiretsion Tasew). Endpoint built in T-2.4 (Dinu Zeynu).
 */
import { apiRequest } from '../lib/apiClient.js';

/** @returns {Promise<{ generatedAt: string, settings: object, hubs: object[], terminals: object[], destinations: object[], places: object[] }>} */
export function fetchDirectory() {
  return apiRequest('/directory');
}

/** Public detail for the card (T-3.2 endpoint, used by T-3.1). */
export function fetchTerminalDetail(terminalId) {
  return apiRequest(`/terminals/${encodeURIComponent(terminalId)}`);
}
