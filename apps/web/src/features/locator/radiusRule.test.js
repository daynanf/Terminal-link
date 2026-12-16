import { describe, it } from 'vitest';

// Owner: T-2.5 (Dagmawi Tesfu). Covers US-02 AC1, AC2.
describe('applyRadiusRule', () => {
  it.todo('returns every Active terminal within 2 km, sorted by distance');
  it.todo('widens to 5 km when nothing is within 2 km');
  it.todo('returns the 3 nearest with outsidePilotArea = true when nothing is within 5 km');
  it.todo('ignores Closed and Draft terminals');
  it.todo('treats a terminal exactly 2000 m away as inside the radius');
  it.todo('uses the radii from settings, not hard-coded numbers (NFR-8.1)');
});
