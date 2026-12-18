import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  haversineMeters,
  NEARBY_RADIUS_M,
  TerminalStatus,
  WIDENED_RADIUS_M,
} from '@terminallink/shared';
import { applyRadiusRule } from './radiusRule.js';

// Isolate the radius rule from the distance formula; geo.test.js tests the real formula separately.
vi.mock('@terminallink/shared', async (importOriginal) => ({
  ...(await importOriginal()),
  haversineMeters: vi.fn(),
}));

const position = { lat: 9.02, lng: 38.76 };
const settings = { nearbyRadiusM: NEARBY_RADIUS_M, widenedRadiusM: WIDENED_RADIUS_M };
const fixtureScale = 111000;

function terminal(id, distanceM, status = TerminalStatus.Active) {
  return {
    id,
    nameEn: `DEV Terminal ${id}`,
    nameAm: 'ዴቭ ተርሚናል',
    lat: position.lat + distanceM / fixtureScale,
    lng: position.lng,
    status,
  };
}

function ids(result) {
  return result.terminals.map((entry) => entry.id);
}

// Owner: T-2.5 (Dagmawi Tesfu). Covers US-02 AC1/AC2, FR2/FR3 and NFR-8.1.
describe('applyRadiusRule', () => {
  beforeEach(() => {
    vi.mocked(haversineMeters).mockImplementation((a, b) =>
      Math.round(Math.abs(a.lat - b.lat) * fixtureScale),
    );
  });

  it('returns every Active terminal within 2 km, sorted by distance', () => {
    const result = applyRadiusRule(
      [terminal(3, 2500), terminal(2, 1800), terminal(1, 500)],
      position,
      settings,
    );
    expect(ids(result)).toEqual([1, 2]);
    expect(result.terminals.map((entry) => entry.distanceM)).toEqual([500, 1800]);
    expect(result.radiusM).toBe(NEARBY_RADIUS_M);
    expect(result.outsidePilotArea).toBe(false);
  });

  it('widens to 5 km when nothing is within 2 km', () => {
    const result = applyRadiusRule(
      [terminal(3, 6000), terminal(2, 5000), terminal(1, 3000)],
      position,
      settings,
    );
    expect(ids(result)).toEqual([1, 2]);
    expect(result.radiusM).toBe(WIDENED_RADIUS_M);
    expect(result.outsidePilotArea).toBe(false);
  });

  it('returns the 3 nearest with outsidePilotArea = true when nothing is within 5 km', () => {
    const result = applyRadiusRule(
      [terminal(4, 9000), terminal(2, 7000), terminal(1, 6000), terminal(3, 8000)],
      position,
      settings,
    );
    expect(ids(result)).toEqual([1, 2, 3]);
    expect(result.terminals.map((entry) => entry.distanceM)).toEqual([6000, 7000, 8000]);
    expect(result.outsidePilotArea).toBe(true);
    expect(result.radiusM).toBeNull();
  });

  it('ignores Closed and Draft terminals', () => {
    const result = applyRadiusRule(
      [
        terminal(1, 100, TerminalStatus.Closed),
        terminal(2, 200, TerminalStatus.Draft),
        terminal(3, 300),
      ],
      position,
      settings,
    );
    expect(ids(result)).toEqual([3]);
  });

  it('treats a terminal exactly 2000 m away as inside the radius', () => {
    const result = applyRadiusRule(
      [terminal(1, NEARBY_RADIUS_M), terminal(2, NEARBY_RADIUS_M + 1)],
      position,
      settings,
    );
    expect(ids(result)).toEqual([1]);
    expect(result.radiusM).toBe(NEARBY_RADIUS_M);
  });

  it('uses the radii from settings, not hard-coded numbers (NFR-8.1)', () => {
    const custom = { nearbyRadiusM: 1000, widenedRadiusM: 3000 };
    const result = applyRadiusRule(
      [terminal(3, 4000), terminal(2, 2800), terminal(1, 1500)],
      position,
      custom,
    );
    expect(ids(result)).toEqual([1, 2]);
    expect(result.radiusM).toBe(custom.widenedRadiusM);
  });

  it('returns fewer than three when fewer than three Active terminals exist', () => {
    const result = applyRadiusRule(
      [terminal(1, 8000), terminal(2, 6000, TerminalStatus.Closed)],
      position,
      settings,
    );
    expect(ids(result)).toEqual([1]);
    expect(result.outsidePilotArea).toBe(true);
  });
});
