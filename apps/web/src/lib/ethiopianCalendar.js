/**
 * Gregorian -> Ethiopian calendar conversion, so Amharic dates read the way people in Addis Ababa
 * write them (NFR-2.4). Pure arithmetic through the Julian Day Number, no library needed.
 *
 * The Ethiopian year has 12 months of 30 days and a 13th month (Pagume) of 5 days, 6 in a leap
 * year. Every 4th year is a leap year, without the Gregorian century exceptions.
 */

/**
 * Reference Julian Day Number of the Amete Mihret era used by the standard conversion formula
 * (1 Meskerem, year 1 is this + 365). With it the leap day (Pagume 6) falls in the year before a
 * Gregorian leap year, e.g. 11 Sep 2023 = Pagume 6, 2015.
 */
const ETHIOPIAN_EPOCH_JDN = 1_723_856;

export const ETHIOPIAN_MONTHS = Object.freeze([
  'መስከረም',
  'ጥቅምት',
  'ኅዳር',
  'ታኅሣሥ',
  'ጥር',
  'የካቲት',
  'መጋቢት',
  'ሚያዝያ',
  'ግንቦት',
  'ሰኔ',
  'ሐምሌ',
  'ነሐሴ',
  'ጳጉሜ',
]);

/** Julian Day Number of a Gregorian date (month 1-12). */
export function gregorianToJdn(year, month, day) {
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  return (
    day +
    Math.floor((153 * m + 2) / 5) +
    365 * y +
    Math.floor(y / 4) -
    Math.floor(y / 100) +
    Math.floor(y / 400) -
    32045
  );
}

/**
 * @returns {{ year: number, month: number, day: number }} month 1-13
 */
export function toEthiopian(year, month, day) {
  const offset = gregorianToJdn(year, month, day) - ETHIOPIAN_EPOCH_JDN;
  const cycle = Math.floor(offset / 1461); // 4-year cycles
  const r = ((offset % 1461) + 1461) % 1461;
  const dayOfYear = (r % 365) + 365 * Math.floor(r / 1460);
  return {
    year: 4 * cycle + Math.floor(r / 365) - Math.floor(r / 1460),
    month: Math.floor(dayOfYear / 30) + 1,
    day: (dayOfYear % 30) + 1,
  };
}
