/**
 * Admin API calls (session, terminals, destinations, hubs, photos).
 * Owners: session functions T-1.4 (Gebremariam Godad); terminal functions T-1.3 (Beza Berhanu).
 */
import { apiRequest } from '../lib/apiClient.js';

export const signIn = (email, password) =>
  apiRequest('/admin/session', { method: 'POST', json: { email, password } });
export const getSession = () => apiRequest('/admin/session');
export const signOut = () => apiRequest('/admin/session', { method: 'DELETE' });

export const listTerminals = () => apiRequest('/admin/terminals');
export const getTerminal = (id) => apiRequest(`/admin/terminals/${id}`);
export const createTerminal = (terminal) =>
  apiRequest('/admin/terminals', { method: 'POST', json: terminal });
export const updateTerminal = (id, terminal) =>
  apiRequest(`/admin/terminals/${id}`, { method: 'PUT', json: terminal });

export const listDestinations = () => apiRequest('/admin/destinations');
export const createDestination = (destination) =>
  apiRequest('/admin/destinations', { method: 'POST', json: destination });
export const listHubs = () => apiRequest('/admin/hubs');

/** multipart/form-data: let the browser set the Content-Type boundary. */
export const uploadPhoto = (terminalId, formData) =>
  apiRequest(`/admin/terminals/${terminalId}/photos`, { method: 'POST', body: formData });

export const listPhotos = (terminalId) => apiRequest(`/admin/terminals/${terminalId}/photos`);
export const deletePhoto = (terminalId, photoId) =>
  apiRequest(`/admin/terminals/${terminalId}/photos/${photoId}`, { method: 'DELETE' });
