import { describe, expect, it } from 'vitest';
import i18n from '../i18n/index.js';
import { formatDate, formatDistance } from './formatters.js';
import { toEthiopian } from './ethiopianCalendar.js';

const en = i18n.getFixedT('en');
const am = i18n.getFixedT('am');

describe('formatDistance', () => {
  it.each([
    [0, '0 m'],
    [7.4, '7 m'],
    [348, '350 m'],
    [994, '990 m'],
    [996, '1.0 km'],
    [1000, '1.0 km'],
    [1449, '1.4 km'],
    [9960, '10 km'],
    [12_345, '12 km'],
  ])('%s m -> %s', (metres, expected) => {
    expect(formatDistance(metres, en)).toBe(expected);
  });

  it('uses Amharic units', () => {
    expect(formatDistance(350, am)).toBe('350 ሜ');
    expect(formatDistance(1400, am)).toBe('1.4 ኪ.ሜ');
  });

  it('returns an empty string for missing or invalid values', () => {
    expect(formatDistance(undefined, en)).toBe('');
    expect(formatDistance(Number.NaN, en)).toBe('');
    expect(formatDistance(-1, en)).toBe('');
  });
});

describe('formatDate', () => {
  it('writes English dates as day, short month, year', () => {
    expect(formatDate('2026-11-12', 'en')).toBe('12 Nov 2026');
    expect(formatDate('2026-01-05', 'en')).toBe('5 Jan 2026');
  });

  it('writes Amharic dates in the Ethiopian calendar', () => {
    expect(formatDate('2026-11-12', 'am')).toBe('ኅዳር 3፣ 2019 ዓ.ም.');
    expect(formatDate('2026-09-11', 'am')).toBe('መስከረም 1፣ 2019 ዓ.ም.');
  });

  it('returns an empty string for a missing or malformed date', () => {
    expect(formatDate(null, 'en')).toBe('');
    expect(formatDate('12/11/2026', 'en')).toBe('');
  });
});

describe('toEthiopian', () => {
  it.each([
    ['Ethiopian New Year 2019', [2026, 9, 11], { year: 2019, month: 1, day: 1 }],
    ['last day before it', [2026, 9, 10], { year: 2018, month: 13, day: 5 }],
    ['Genna (Christmas)', [2026, 1, 7], { year: 2018, month: 4, day: 29 }],
    ['the leap day Pagume 6', [2023, 9, 11], { year: 2015, month: 13, day: 6 }],
    ['New Year after a leap year', [2023, 9, 12], { year: 2016, month: 1, day: 1 }],
    ['29 February', [2024, 2, 29], { year: 2016, month: 6, day: 21 }],
  ])('%s', (_name, gregorian, expected) => {
    expect(toEthiopian(...gregorian)).toEqual(expected);
  });
});
