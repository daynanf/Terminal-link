import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GEOLOCATION_TIMEOUT_MS, NEARBY_RADIUS_M, WIDENED_RADIUS_M } from '@terminallink/shared';
import { locateNearby } from './locatorController.js';

const position = { lat: 9.012345, lng: 38.765432, accuracy: 8 };
const directory = {
  generatedAt: '2026-01-01T00:00:00Z',
  settings: {
    nearbyRadiusM: NEARBY_RADIUS_M,
    widenedRadiusM: WIDENED_RADIUS_M,
    freshnessDays: 90,
  },
  hubs: [],
  destinations: [],
  places: [],
  terminals: [
    {
      id: 1,
      nameEn: 'DEV Terminal',
      nameAm: 'ዴቭ ተርሚናል',
      status: 'Active',
      lat: 9.013,
      lng: 38.766,
    },
  ],
};

const getPosition = vi.fn();
const fetchStub = vi.fn();
let originalGeolocation;

function allowPosition() {
  getPosition.mockImplementation((success) =>
    success({
      coords: { latitude: position.lat, longitude: position.lng, accuracy: position.accuracy },
    }),
  );
}

// Owner: T-2.5 (Dagmawi Tesfu). US-02 AC3, FR4 and NFR-10.2.
describe('locateNearby', () => {
  beforeEach(() => {
    originalGeolocation = Object.getOwnPropertyDescriptor(navigator, 'geolocation');
    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: { getCurrentPosition: getPosition },
    });
    getPosition.mockReset();
    fetchStub.mockReset();
    fetchStub.mockImplementation(async () => ({
      ok: true,
      status: 200,
      json: async () => structuredClone(directory),
    }));
    vi.stubGlobal('fetch', fetchStub);
  });

  afterEach(() => {
    if (originalGeolocation) {
      Object.defineProperty(navigator, 'geolocation', originalGeolocation);
    } else {
      delete navigator.geolocation;
    }
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('returns the located state when permission is granted', async () => {
    allowPosition();
    const result = await locateNearby();
    expect(result.state).toBe('located');
    expect(result.position).toMatchObject(position);
    expect(result.result.terminals.map((entry) => entry.id)).toEqual([1]);
    expect(getPosition).toHaveBeenCalled();
  });

  it('returns fallback "denied" when permission is denied', async () => {
    getPosition.mockImplementation((_success, error) => error({ code: 1, message: 'Denied' }));
    await expect(locateNearby()).resolves.toMatchObject({ state: 'fallback', reason: 'denied' });
  });

  it('returns fallback "timeout" when no position arrives within 10 s (use fake timers)', async () => {
    vi.useFakeTimers();
    getPosition.mockImplementation((_success, error, options) =>
      setTimeout(() => error({ code: 3, message: 'Timeout' }), options?.timeout ?? 60000),
    );
    const result = expect(locateNearby()).resolves.toMatchObject({
      state: 'fallback',
      reason: 'timeout',
    });
    await Promise.all([result, vi.advanceTimersByTimeAsync(GEOLOCATION_TIMEOUT_MS)]);
    expect(getPosition).toHaveBeenCalledWith(
      expect.any(Function),
      expect.any(Function),
      expect.objectContaining({ timeout: GEOLOCATION_TIMEOUT_MS }),
    );
  });

  it('returns fallback "unavailable" when the position is unavailable', async () => {
    getPosition.mockImplementation((_success, error) => error({ code: 2, message: 'Unavailable' }));
    await expect(locateNearby()).resolves.toMatchObject({
      state: 'fallback',
      reason: 'unavailable',
    });
  });

  it('PRIVACY: no fetch URL, header or body contains the latitude or longitude (spy on fetch)', async () => {
    allowPosition();
    await expect(locateNearby()).resolves.toMatchObject({ state: 'located' });
    // Must actually download the directory; an implementation that never fetches cannot pass.
    expect(fetchStub).toHaveBeenCalled();
    for (const [input, options] of fetchStub.mock.calls) {
      const url = typeof input === 'string' ? input : (input.url ?? String(input));
      const resolved = new URL(url, 'https://example.test');
      const headers = new Headers(options?.headers ?? input?.headers);
      const body = options?.body ?? (input instanceof Request ? await input.clone().text() : '');
      expect(resolved.pathname).toBe('/api/v1/directory');
      expect(resolved.search).toBe('');
      const outbound = JSON.stringify({ url, headers: [...headers.entries()], body });
      expect(outbound).not.toContain(String(position.lat));
      expect(outbound).not.toContain(String(position.lng));
      expect(body ?? '').toBe('');
    }
  });
});
