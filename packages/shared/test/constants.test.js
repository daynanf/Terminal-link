import { describe, expect, it } from 'vitest';
import {
  ADDIS_ABABA_BBOX,
  FRESHNESS_DAYS,
  NEARBY_RADIUS_M,
  TerminalStatus,
  WIDENED_RADIUS_M,
} from '../src/index.js';

// Guards the values fixed by the SRS against accidental edits.
describe('shared constants match the SRS', () => {
  it('uses the Addis Ababa bounding box of Table 3.20', () => {
    expect(ADDIS_ABABA_BBOX).toEqual({ minLat: 8.83, maxLat: 9.1, minLng: 38.65, maxLng: 38.91 });
  });

  it('uses the 2 km -> 5 km radius rule and the 90-day freshness period', () => {
    expect(NEARBY_RADIUS_M).toBe(2000);
    expect(WIDENED_RADIUS_M).toBe(5000);
    expect(FRESHNESS_DAYS).toBe(90);
  });

  it('cannot be modified at run time', () => {
    expect(Object.isFrozen(TerminalStatus)).toBe(true);
  });
});
