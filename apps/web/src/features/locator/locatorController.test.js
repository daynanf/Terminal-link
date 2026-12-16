import { describe, it } from 'vitest';

// Owner: T-2.5 (Dagmawi Tesfu). Covers US-02 AC3 and risk R1.
describe('locateNearby', () => {
  it.todo('returns the located state when permission is granted');
  it.todo('returns fallback "denied" when permission is denied');
  it.todo('returns fallback "timeout" when no position arrives within 10 s (use fake timers)');
  it.todo(
    'PRIVACY: no fetch URL, header or body contains the latitude or longitude (spy on fetch)',
  );
});
