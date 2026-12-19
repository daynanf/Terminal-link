import { describe, expect, it } from 'vitest';
import { north, terminal } from '../../test/fixtures.js';
import { closedAlternatives } from './closedAlternatives.js';

const closed = terminal({
  id: 1,
  ...north(0),
  status: 'Closed',
  closedDate: '2026-11-01',
  destinationIds: [10, 11],
});

describe('closedAlternatives (FR10)', () => {
  it('offers up to 3 nearest Active terminals serving one of the same destinations', () => {
    const terminals = [
      closed,
      terminal({ id: 2, ...north(900), destinationIds: [10] }),
      terminal({ id: 3, ...north(100), destinationIds: [99] }), // nearest, but other destination
      terminal({ id: 4, ...north(300), destinationIds: [11] }),
      terminal({ id: 5, ...north(700), destinationIds: [10, 11] }),
      terminal({ id: 6, ...north(1200), destinationIds: [11] }),
      terminal({ id: 7, ...north(50), destinationIds: [10], status: 'Closed' }),
    ];
    const result = closedAlternatives(closed, terminals);

    expect(result.map((t) => t.id)).toEqual([4, 5, 2]);
    expect(result[0]).not.toHaveProperty('distanceM');
  });

  it('falls back to the nearest open terminals when none serves the same destinations', () => {
    const terminals = [
      closed,
      terminal({ id: 2, ...north(900), destinationIds: [20] }),
      terminal({ id: 3, ...north(100), destinationIds: [21] }),
    ];
    expect(closedAlternatives(closed, terminals).map((t) => t.id)).toEqual([3, 2]);
  });

  it('returns nothing when there is no open terminal at all', () => {
    expect(closedAlternatives(closed, [closed])).toEqual([]);
  });
});
