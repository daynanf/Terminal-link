import { describe, it } from 'vitest';

// Owner: T-3.3 (Biniam Wale) with T-3.2 (Gebremariam Godad). Covers US-03.
describe('GET /api/v1/terminals/:id', () => {
  it.todo(
    'returns names, hub, served destinations with boarding notes, latest photo, last-verified date and source',
  );
  it.todo('returns 404 for a Draft terminal');
  it.todo('returns 404 for an unknown id');
  it.todo('returns closedDate for a Closed terminal');
});
