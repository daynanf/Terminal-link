import { describe, expect, it } from 'vitest';
import { daysBetween, deriveFreshness } from '../src/index.js';

describe('deriveFreshness (FR8, NFR-1.5)', () => {
  const today = '2026-12-01';
  const active = (lastVerifiedDate) => ({ status: 'Active', lastVerifiedDate });

  it('counts whole days across months and leap years', () => {
    expect(daysBetween('2026-09-02', today)).toBe(90);
    expect(daysBetween('2028-02-28', '2028-03-01')).toBe(2);
  });

  it('flags only MORE than 90 days', () => {
    expect(deriveFreshness(active('2026-09-02'), today)).toBe('Verified'); // exactly 90
    expect(deriveFreshness(active('2026-09-01'), today)).toBe('MayBeOutdated'); // 91
  });

  it('honours a configured period (NFR-8.1)', () => {
    expect(deriveFreshness(active('2026-11-01'), today, 14)).toBe('MayBeOutdated');
  });

  it('never flags Closed terminals: they show "Closed since" instead', () => {
    expect(deriveFreshness({ status: 'Closed', lastVerifiedDate: '2020-01-01' }, today)).toBe(
      'Verified',
    );
  });
});
