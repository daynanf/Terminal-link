import { describe, expect, it } from 'vitest';
import { haversineMeters } from '../src/index.js';

// Owner: T-2.5 (Dagmawi Tesfu) for haversineMeters, T-1.7 (Dagmawi Tesfu) for isInsideAddisAbaba.
describe('haversineMeters', () => {
  const from = { lat: 9, lng: 38.75 };
  const to = { lat: 9.01, lng: 38.75 };

  it('returns 0 for the same point', () => {
    expect(haversineMeters(from, from)).toBe(0);
  });

  it('returns a known distance within 1% of a reference value', () => {
    // Synthetic points 0.01 degrees apart on the same meridian: 1111.95 m on a sphere.
    const referenceM = 1111.95;
    expect(Math.abs(haversineMeters(from, to) - referenceM) / referenceM).toBeLessThan(0.01);
  });

  it('is symmetric: distance(a, b) equals distance(b, a)', () => {
    expect(haversineMeters(from, to)).toBeCloseTo(haversineMeters(to, from), 6);
  });
});

describe('isInsideAddisAbaba', () => {
  it.todo('accepts a point inside the bounding box and points exactly on its edges');
  it.todo('rejects points north, south, east and west of the box');
  it.todo('rejects swapped latitude and longitude');
});
