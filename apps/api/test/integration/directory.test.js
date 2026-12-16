import { describe, it } from 'vitest';

// Owner: T-2.5 (Dagmawi Tesfu). Covers T-2.4 and risk R1 (passenger location never sent to the server).
describe('GET /api/v1/directory', () => {
  it.todo('returns Active and Closed terminals but never Draft ones');
  it.todo('returns only public fields (no ids of admins, no personal data)');
  it.todo('includes hubs, destinations, places and settings');
  it.todo('marks a terminal verified more than 90 days ago as MayBeOutdated');
  it.todo('stays under 100 KB for 500 terminals');
  it.todo('sets Cache-Control max-age=300');
  it.todo('refuses ?lat=..&lng=.. and other location parameters with 400');
});
