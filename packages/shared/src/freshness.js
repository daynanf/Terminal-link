/**
 * Freshness label (FR8, FR31, NFR-1.5, BR-06): an Active terminal whose last verification is MORE than
 * `freshnessDays` (default 90) days old is "May be outdated".
 */
import { FRESHNESS_DAYS } from './constants.js';
import { Freshness, TerminalStatus } from './enums.js';

const MS_PER_DAY = 24 * 60 * 60 * 1000;

/** Whole days from `fromDate` to `toDate`, both 'YYYY-MM-DD'. */
export function daysBetween(fromDate, toDate) {
  return Math.round(
    (Date.parse(`${toDate}T00:00:00Z`) - Date.parse(`${fromDate}T00:00:00Z`)) / MS_PER_DAY,
  );
}

/**
 * @param {{ status: string, lastVerifiedDate: string }} terminal
 * @param {string} today  'YYYY-MM-DD' (Addis Ababa date)
 * @param {number} [freshnessDays]
 * @returns {'Verified' | 'MayBeOutdated'}
 */
export function deriveFreshness(terminal, today, freshnessDays = FRESHNESS_DAYS) {
  return terminal.status === TerminalStatus.Active &&
    daysBetween(terminal.lastVerifiedDate, today) > freshnessDays
    ? Freshness.MayBeOutdated
    : Freshness.Verified;
}
