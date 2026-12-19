import { describe, expect, it } from 'vitest';
import { ORIGIN, SETTINGS, north, terminal } from '../../test/fixtures.js';
import { applyRadiusRule } from './radiusRule.js';

const ids = (result) => result.terminals.map((t) => t.id);

describe('applyRadiusRule (FR2, FR3, US-02 AC1-AC2)', () => {
  it('returns every Active terminal within 2 km, nearest first, with its distance', () => {
    const terminals = [
      terminal({ id: 1, ...north(1500) }),
      terminal({ id: 2, ...north(500) }),
      terminal({ id: 3, ...north(3500) }),
    ];
    const result = applyRadiusRule(terminals, ORIGIN, SETTINGS);

    expect(ids(result)).toEqual([2, 1]);
    expect(result.terminals.map((t) => t.distanceM)).toEqual([500, 1500]);
    expect(result).toMatchObject({ radiusM: 2000, outsidePilotArea: false });
  });

  it('widens to 5 km when nothing is within 2 km', () => {
    const terminals = [terminal({ id: 1, ...north(4900) }), terminal({ id: 2, ...north(2100) })];
    const result = applyRadiusRule(terminals, ORIGIN, SETTINGS);

    expect(ids(result)).toEqual([2, 1]);
    expect(result).toMatchObject({ radiusM: 5000, outsidePilotArea: false });
  });

  it('falls back to the 3 nearest, flagged as outside the pilot area, beyond 5 km', () => {
    const terminals = [6000, 9000, 7000, 8000].map((m, i) => terminal({ id: i + 1, ...north(m) }));
    const result = applyRadiusRule(terminals, ORIGIN, SETTINGS);

    expect(ids(result)).toEqual([1, 3, 4]);
    expect(result).toMatchObject({ radiusM: null, outsidePilotArea: true });
  });

  it('ignores Closed and Draft terminals even when they are closest', () => {
    const terminals = [
      terminal({ id: 1, ...north(100), status: 'Closed', closedDate: '2026-11-01' }),
      terminal({ id: 2, ...north(200), status: 'Draft' }),
      terminal({ id: 3, ...north(900) }),
    ];
    expect(ids(applyRadiusRule(terminals, ORIGIN, SETTINGS))).toEqual([3]);
  });

  it('counts a terminal exactly on the 2 km line as inside, and 2001 m as outside', () => {
    const onTheLine = applyRadiusRule([terminal({ id: 1, ...north(2000) })], ORIGIN, SETTINGS);
    const justOutside = applyRadiusRule([terminal({ id: 1, ...north(2001) })], ORIGIN, SETTINGS);

    expect(onTheLine.radiusM).toBe(2000);
    expect(justOutside.radiusM).toBe(5000);
  });

  it('uses the radii from the settings, not fixed numbers (NFR-8.1)', () => {
    const terminals = [terminal({ id: 1, ...north(500) }), terminal({ id: 2, ...north(900) })];
    const result = applyRadiusRule(terminals, ORIGIN, { nearbyRadiusM: 400, widenedRadiusM: 600 });

    expect(ids(result)).toEqual([1]);
    expect(result.radiusM).toBe(600);
  });

  it('returns an empty, outside-area result when there are no Active terminals at all', () => {
    expect(applyRadiusRule([], ORIGIN, SETTINGS)).toEqual({
      terminals: [],
      radiusM: null,
      outsidePilotArea: true,
    });
  });

  it('does not change the terminals it was given', () => {
    const terminals = [terminal({ id: 1, ...north(500) })];
    applyRadiusRule(terminals, ORIGIN, SETTINGS);
    expect(terminals[0]).not.toHaveProperty('distanceM');
  });
});
