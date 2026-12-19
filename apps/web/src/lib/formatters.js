/**
 * Display formatting shared by the map list, the detail card and search results (T-3.1).
 *
 * Both functions take the i18n `t` function (or a language code) instead of reading global state,
 * so they are pure and easy to test in either language.
 */
import { Language } from '@terminallink/shared';
import { ETHIOPIAN_MONTHS, toEthiopian } from './ethiopianCalendar.js';

const ENGLISH_MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

/**
 * Walking distance as people say it (FR2): metres below 1 km, rounded to 10 m so the number does
 * not suggest more precision than a phone's GPS has; one decimal of a kilometre up to 10 km.
 * @param {number} metres
 * @param {(key: string, options?: object) => string} t  i18n translate function
 */
export function formatDistance(metres, t) {
  if (!Number.isFinite(metres) || metres < 0) return '';
  if (metres < 1000) {
    const value = metres < 10 ? Math.round(metres) : Math.round(metres / 10) * 10;
    if (value < 1000) return t('units.m', { value });
  }
  const tenths = Math.round(metres / 100) / 10;
  const value = tenths < 10 ? tenths.toFixed(1) : String(Math.round(metres / 1000));
  return t('units.km', { value });
}

/** Splits 'YYYY-MM-DD' into numbers; null for anything else. */
function parseIsoDate(isoDate) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate ?? '');
  if (!match) return null;
  return { year: Number(match[1]), month: Number(match[2]), day: Number(match[3]) };
}

/**
 * A calendar date (verification date, closing date, photo date) for display (NFR-2.4).
 *  - English: "12 Nov 2026" (no time zone shift: the stored value is a plain date).
 *  - Amharic: the Ethiopian calendar, e.g. "ኅዳር 3፣ 2019 ዓ.ም.".
 * @param {string} isoDate  'YYYY-MM-DD'
 * @param {string} language 'en' or 'am'
 */
export function formatDate(isoDate, language) {
  const date = parseIsoDate(isoDate);
  if (!date) return '';
  if (language === Language.Amharic) {
    const ethiopian = toEthiopian(date.year, date.month, date.day);
    return `${ETHIOPIAN_MONTHS[ethiopian.month - 1]} ${ethiopian.day}፣ ${ethiopian.year} ዓ.ም.`;
  }
  return `${date.day} ${ENGLISH_MONTHS[date.month - 1]} ${date.year}`;
}
