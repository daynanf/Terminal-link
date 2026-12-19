/**
 * Reusable field rules. Messages are i18n keys (see issues.js).
 */
import { z } from 'zod';
import { ADDIS_ABABA_BBOX, NAME_MAX_LENGTH } from '../constants.js';
import { roundCoordinate } from '../geo.js';

const ETHIOPIC = /[ሀ-፿ᎀ-᎟ⶀ-⷟꬀-꬯]/;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** "required" when the value is missing, "invalid" otherwise. */
const requiredOr = (otherKey) => (issue) =>
  issue.input === undefined || issue.input === null ? 'validation.required' : otherKey;

/** Required text, trimmed, not empty, at most `max` characters. */
export const requiredText = (max) =>
  z
    .string({ error: requiredOr('validation.invalid') })
    .trim()
    .min(1, 'validation.required')
    .max(max, 'validation.tooLong');

/** Optional text: empty or missing becomes null. */
export const optionalText = (max) =>
  z
    .string({ error: 'validation.invalid' })
    .trim()
    .max(max, 'validation.tooLong')
    .nullish()
    .transform((value) => (value ? value : null));

export const nameEn = requiredText(NAME_MAX_LENGTH);

/** Amharic name: required and must contain Ethiopic script (SRS Table 3.20). */
export const nameAm = requiredText(NAME_MAX_LENGTH).refine((value) => ETHIOPIC.test(value), {
  message: 'validation.ethiopicRequired',
});

export const positiveId = z
  .number({ error: requiredOr('validation.invalid') })
  .int('validation.invalid')
  .positive('validation.invalid');

/** Latitude/longitude inside Addis Ababa, rounded to 6 decimals. */
export const latitude = z
  .number({ error: requiredOr('validation.number') })
  .min(ADDIS_ABABA_BBOX.minLat, 'validation.outsideAddisAbaba')
  .max(ADDIS_ABABA_BBOX.maxLat, 'validation.outsideAddisAbaba')
  .transform(roundCoordinate);

export const longitude = z
  .number({ error: requiredOr('validation.number') })
  .min(ADDIS_ABABA_BBOX.minLng, 'validation.outsideAddisAbaba')
  .max(ADDIS_ABABA_BBOX.maxLng, 'validation.outsideAddisAbaba')
  .transform(roundCoordinate);

/** True when `value` is a real calendar date in YYYY-MM-DD form. */
export function isIsoDate(value) {
  if (typeof value !== 'string' || !ISO_DATE.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

/** Today's date in Addis Ababa (EAT, UTC+3) as YYYY-MM-DD. */
export function todayInAddisAbaba(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Addis_Ababa',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

/** A YYYY-MM-DD date that is not after today in Addis Ababa. */
export const pastOrTodayDate = (getToday = todayInAddisAbaba) =>
  z
    .string({ error: requiredOr('validation.invalidDate') })
    .refine(isIsoDate, 'validation.invalidDate')
    .refine((value) => value <= getToday(), 'validation.futureDate');
