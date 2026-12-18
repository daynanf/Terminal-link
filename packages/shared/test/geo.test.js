import { describe, expect, it } from 'vitest';
import { ADDIS_ABABA_BBOX, isInsideAddisAbaba } from '../src/index.js';

// Owner: T-2.5 (Dagmawi Tesfu) for haversineMeters, T-1.7 (Dagmawi Tesfu) for isInsideAddisAbaba.
describe('haversineMeters', () => {
  it.todo('returns 0 for the same point');
  it.todo('returns a known distance, e.g. Piassa to Megenagna, within 1% of a reference value');
  it.todo('is symmetric: distance(a, b) === distance(b, a)');
});

const { minLat, maxLat, minLng, maxLng } = ADDIS_ABABA_BBOX;
const center = { lat: (minLat + maxLat) / 2, lng: (minLng + maxLng) / 2 };
const step = 0.000001; // Smallest stored coordinate increment (SRS Table 3.20).

describe('isInsideAddisAbaba', () => {
  it('accepts a point inside the bounding box and points exactly on its edges', () => {
    const points = [
      center,
      { lat: minLat, lng: center.lng },
      { lat: maxLat, lng: center.lng },
      { lat: center.lat, lng: minLng },
      { lat: center.lat, lng: maxLng },
      { lat: minLat, lng: minLng },
      { lat: minLat, lng: maxLng },
      { lat: maxLat, lng: minLng },
      { lat: maxLat, lng: maxLng },
    ];
    for (const point of points) {
      expect(isInsideAddisAbaba(point)).toBe(true);
    }
  });

  it('rejects points north, south, east and west of the box', () => {
    const points = [
      { lat: maxLat + step, lng: center.lng },
      { lat: minLat - step, lng: center.lng },
      { lat: center.lat, lng: maxLng + step },
      { lat: center.lat, lng: minLng - step },
    ];
    for (const point of points) {
      expect(isInsideAddisAbaba(point)).toBe(false);
    }
  });

  it('rejects swapped latitude and longitude', () => {
    expect(isInsideAddisAbaba({ lat: center.lng, lng: center.lat })).toBe(false);
  });
});
