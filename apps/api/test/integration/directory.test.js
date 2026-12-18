import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../../src/app.js';

// Owner: T-2.5 (Dagmawi Tesfu). Covers T-2.4 and risk R1 (passenger location never sent to the server).
// The six data-dependent cases await the actual schema and isolated DEV fixtures.
describe('GET /api/v1/directory', () => {
  it.todo('returns Active and Closed terminals but never Draft ones');
  it.todo('returns only public fields (no ids of admins, no personal data)');
  it.todo('includes hubs, destinations, places and settings');
  it.todo('marks a terminal verified more than 90 days ago as MayBeOutdated');
  it.todo('stays under 100 KB for 500 terminals');
  it.todo('sets Cache-Control max-age=300');

  it('refuses ?lat=..&lng=.. and other location parameters with 400', async () => {
    const client = request(createApp());
    const parameters = [
      'lat',
      'lng',
      'lon',
      'latitude',
      'longitude',
      'position',
      'coords',
      'location',
      'near',
      'LAT',
    ];
    const responses = await Promise.all(
      parameters.map((key) => client.get('/api/v1/directory').query({ [key]: '9.01' })),
    );
    responses.forEach((response, index) => {
      expect(response.status, `location query ${parameters[index]}`).toBe(400);
      expect(response.body.error.code).toBe('BAD_REQUEST');
    });
  });
});
