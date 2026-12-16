/**
 * Minimal fetch wrapper for the TerminalLink API. Every API call in the web app goes through here.
 * Same-origin `/api/v1` in development (Vite proxy) and staging (host rewrite), so the admin session
 * cookie is first-party and no CORS set-up is needed.
 *
 * PRIVACY (NFR-10.2): never put the passenger's position in a URL, query or body.
 */
const API_BASE = '/api/v1';

export class ApiError extends Error {
  constructor(status, body) {
    super(body?.error?.message ?? `Request failed with status ${status}`);
    this.name = 'ApiError';
    this.status = status;
    this.code = body?.error?.code;
    /** Field errors from the API: [{ field, messageKey }] - translate messageKey with t(). */
    this.fields = body?.error?.fields ?? [];
  }
}

/**
 * @param {string} path      e.g. '/directory'
 * @param {RequestInit & { json?: unknown }} [options]
 */
export async function apiRequest(path, { json, headers, ...options } = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    credentials: 'same-origin',
    ...options,
    headers: {
      Accept: 'application/json',
      ...(json !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...headers,
    },
    body: json !== undefined ? JSON.stringify(json) : options.body,
  });

  if (response.status === 204) return null;
  const body = await response.json().catch(() => null);
  if (!response.ok) throw new ApiError(response.status, body);
  return body;
}
