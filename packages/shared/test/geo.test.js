import { describe, expect, it } from 'vitest';
import {
  ADDIS_ABABA_BBOX,
  haversineMeters,
  isInsideAddisAbaba,
  roundCoordinate,
  withDistances,
} from '../src/index.js';

describe('haversineMeters (T-2.3)', () => {
  const a = { lat: 9.0, lng: 38.75 };

  it('returns 0 for the same point', () => {
    expect(haversineMeters(a, a)).toBe(0);
  });

  it('measures 0.01° of latitude as about 1 112 m', () => {
    // 2πR / 360 * 0.01 = 1111.95 m for R = 6 371 km.
    expect(haversineMeters(a, { lat: 9.01, lng: 38.75 })).toBeCloseTo(1111.95, 1);
  });

  it('shrinks longitude distances by cos(latitude)', () => {
    const east = haversineMeters(a, { lat: 9.0, lng: 38.76 });
    expect(east).toBeCloseTo(1111.95 * Math.cos((9 * Math.PI) / 180), 0);
  });

  it('is symmetric', () => {
    const b = { lat: 9.03, lng: 38.79 };
    expect(haversineMeters(a, b)).toBeCloseTo(haversineMeters(b, a), 9);
  });
});

describe('withDistances', () => {
  it('adds rounded distances and sorts nearest first without mutating the input', () => {
    const origin = { lat: 9.0, lng: 38.75 };
    const items = [
      { id: 'far', lat: 9.02, lng: 38.75 },
      { id: 'near', lat: 9.001, lng: 38.75 },
    ];
    const result = withDistances(items, origin);
    expect(result.map((item) => item.id)).toEqual(['near', 'far']);
    expect(result[0].distanceM).toBe(111);
    expect(items[0]).not.toHaveProperty('distanceM');
  });
});

describe('isInsideAddisAbaba (T-1.2)', () => {
  const { minLat, maxLat, minLng, maxLng } = ADDIS_ABABA_BBOX;
  const mid = { lat: (minLat + maxLat) / 2, lng: (minLng + maxLng) / 2 };

  it('accepts the centre and every edge and corner of the box', () => {
    for (const lat of [minLat, mid.lat, maxLat]) {
      for (const lng of [minLng, mid.lng, maxLng]) {
        expect(isInsideAddisAbaba({ lat, lng })).toBe(true);
      }
    }
  });

  it('rejects points just outside each side', () => {
    const e = 0.000001;
    expect(isInsideAddisAbaba({ lat: maxLat + e, lng: mid.lng })).toBe(false);
    expect(isInsideAddisAbaba({ lat: minLat - e, lng: mid.lng })).toBe(false);
    expect(isInsideAddisAbaba({ lat: mid.lat, lng: maxLng + e })).toBe(false);
    expect(isInsideAddisAbaba({ lat: mid.lat, lng: minLng - e })).toBe(false);
  });

  it('rejects swapped latitude and longitude', () => {
    expect(isInsideAddisAbaba({ lat: mid.lng, lng: mid.lat })).toBe(false);
  });

  it('rejects missing or non-numeric values', () => {
    expect(isInsideAddisAbaba(undefined)).toBe(false);
    expect(isInsideAddisAbaba({ lat: '9.0', lng: 38.75 })).toBe(false);
    expect(isInsideAddisAbaba({ lat: NaN, lng: 38.75 })).toBe(false);
  });
});

describe('roundCoordinate', () => {
  it('keeps 6 decimal places', () => {
    expect(roundCoordinate(9.0123456789)).toBe(9.012346);
  });
});
