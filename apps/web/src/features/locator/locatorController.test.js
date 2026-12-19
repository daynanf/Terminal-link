import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { jsonResponse, north, sampleDirectory } from '../../test/fixtures.js';
import { resetDirectoryCache } from '../../services/directoryApi.js';
import { getCurrentPosition, LocationError } from './geolocation.js';
import { locateNearby, relocate } from './locatorController.js';

const PASSENGER = north(0);

/** A fake navigator.geolocation that answers with a position or an error code. */
function fakeGeolocation({ position, errorCode } = {}) {
  return {
    getCurrentPosition: vi.fn((onSuccess, onError) => {
      if (position) {
        onSuccess({ coords: { latitude: position.lat, longitude: position.lng, accuracy: 20 } });
      } else if (errorCode) {
        onError({ code: errorCode });
      }
      // neither: the user never answers the permission prompt
    }),
  };
}

describe('getCurrentPosition', () => {
  afterEach(() => vi.useRealTimers());

  it('resolves the coordinates and accuracy', async () => {
    const geolocation = fakeGeolocation({ position: { lat: 9.01, lng: 38.76 } });
    await expect(getCurrentPosition({ geolocation })).resolves.toEqual({
      lat: 9.01,
      lng: 38.76,
      accuracy: 20,
    });
  });

  it.each([
    [1, 'denied'],
    [2, 'unavailable'],
    [3, 'timeout'],
  ])('maps browser error code %i to "%s"', async (errorCode, reason) => {
    await expect(
      getCurrentPosition({ geolocation: fakeGeolocation({ errorCode }) }),
    ).rejects.toMatchObject({ name: 'LocationError', reason });
  });

  it('reports "unavailable" when the browser has no geolocation', async () => {
    await expect(getCurrentPosition({ geolocation: undefined })).rejects.toMatchObject({
      reason: 'unavailable',
    });
  });

  it('gives up with "timeout" after 10 s when the prompt is never answered', async () => {
    vi.useFakeTimers();
    const pending = getCurrentPosition({ geolocation: fakeGeolocation() });
    const outcome = expect(pending).rejects.toMatchObject({ reason: 'timeout' });

    await vi.advanceTimersByTimeAsync(9_999);
    let settled = false;
    pending.catch(() => {}).finally(() => (settled = true));
    await Promise.resolve();
    expect(settled).toBe(false);

    await vi.advanceTimersByTimeAsync(1);
    await outcome;
  });
});

describe('locateNearby (US-02 AC3)', () => {
  it('returns the located state with the nearby terminals when permission is granted', async () => {
    const outcome = await locateNearby({
      fetchDirectoryFn: async () => sampleDirectory(),
      getPositionFn: async () => PASSENGER,
    });

    expect(outcome.state).toBe('located');
    expect(outcome.position).toEqual(PASSENGER);
    expect(outcome.result.terminals.map((t) => t.id)).toEqual([1, 2]);
    expect(outcome.result.radiusM).toBe(2000);
  });

  it.each(['denied', 'unavailable', 'timeout'])(
    'returns the fallback state "%s" with the directory, so search still works (FR4)',
    async (reason) => {
      const outcome = await locateNearby({
        fetchDirectoryFn: async () => sampleDirectory(),
        getPositionFn: async () => {
          throw new LocationError(reason);
        },
      });

      expect(outcome).toMatchObject({ state: 'fallback', reason });
      expect(outcome.directory.terminals).toHaveLength(5);
    },
  );

  it('asks for the position while the directory is still downloading', async () => {
    let finishDownload;
    const getPositionFn = vi.fn(async () => PASSENGER);
    const pending = locateNearby({
      fetchDirectoryFn: () => new Promise((resolve) => (finishDownload = resolve)),
      getPositionFn,
    });

    expect(getPositionFn).toHaveBeenCalledTimes(1);
    finishDownload(sampleDirectory());
    await expect(pending).resolves.toMatchObject({ state: 'located' });
  });

  it('rejects when the directory cannot be downloaded', async () => {
    await expect(
      locateNearby({
        fetchDirectoryFn: async () => {
          throw new Error('offline');
        },
        getPositionFn: async () => PASSENGER,
      }),
    ).rejects.toThrow('offline');
  });

  it('relocate asks for the position again without downloading the directory', async () => {
    const outcome = await relocate(sampleDirectory(), { getPositionFn: async () => north(3400) });
    expect(outcome.state).toBe('located');
    expect(outcome.result.terminals[0].id).toBe(4);
  });
});

describe('PRIVACY: the position never leaves the device (NFR-10.2, risk R1)', () => {
  // Distinctive coordinates, so any leak is easy to spot in requests or storage.
  const SECRET = { lat: 9.012345, lng: 38.765432 };
  const leaks = (text) => /9\.0123|38\.7654/.test(text);

  beforeEach(() => {
    resetDirectoryCache();
    window.localStorage.clear();
    window.sessionStorage.clear();
  });

  it('sends one request for the directory, with no coordinates in the URL, headers or body', async () => {
    const fetchSpy = vi.fn(async () => jsonResponse(sampleDirectory()));
    vi.stubGlobal('fetch', fetchSpy);

    const outcome = await locateNearby({ getPositionFn: async () => SECRET });
    await relocate(outcome.directory, { getPositionFn: async () => SECRET });

    expect(outcome.state).toBe('located');
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    const [url, options] = fetchSpy.mock.calls[0];
    expect(url).toBe('/api/v1/directory');
    expect(options.body).toBeUndefined();
    expect(leaks(JSON.stringify({ url, options }))).toBe(false);
  });

  it('does not keep the position in storage or cookies', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => jsonResponse(sampleDirectory())),
    );
    await locateNearby({ getPositionFn: async () => SECRET });

    const stored = [window.localStorage, window.sessionStorage]
      .flatMap((storage) => Object.keys(storage).map((key) => `${key}=${storage.getItem(key)}`))
      .join(';');
    expect(leaks(stored)).toBe(false);
    expect(leaks(document.cookie)).toBe(false);
  });
});

describe('loadDirectory', () => {
  beforeEach(() => resetDirectoryCache());

  it('downloads the directory once per page load and retries after a failure', async () => {
    const { loadDirectory } = await import('../../services/directoryApi.js');
    const fetchSpy = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse({ error: { code: 'INTERNAL' } }, 500))
      .mockImplementation(async () => jsonResponse(sampleDirectory()));
    vi.stubGlobal('fetch', fetchSpy);

    await expect(loadDirectory()).rejects.toMatchObject({ status: 500 });
    await loadDirectory();
    await loadDirectory();
    expect(fetchSpy).toHaveBeenCalledTimes(2);
  });
});
