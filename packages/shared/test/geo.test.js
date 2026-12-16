import { describe, it } from 'vitest';

// Owner: T-2.5 (Dagmawi Tesfu) for haversineMeters, T-1.7 (Dagmawi Tesfu) for isInsideAddisAbaba.
describe('haversineMeters', () => {
  it.todo('returns 0 for the same point');
  it.todo('returns a known distance, e.g. Piassa to Megenagna, within 1% of a reference value');
  it.todo('is symmetric: distance(a, b) === distance(b, a)');
});

describe('isInsideAddisAbaba', () => {
  it.todo('accepts a point inside the bounding box and points exactly on its edges');
  it.todo('rejects points north, south, east and west of the box');
  it.todo('rejects swapped latitude and longitude');
});
