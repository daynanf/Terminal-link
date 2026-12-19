/**
 * Validation for a gazetteer place: neighbourhood or landmark (US-05, FR26).
 */
import { z } from 'zod';
import { PlaceType } from '../enums.js';
import { latitude, longitude, nameAm, nameEn } from './fields.js';
import { validateWith } from './issues.js';

export const placeInputSchema = z.object({
  nameEn,
  nameAm,
  type: z.enum(Object.values(PlaceType), { error: 'validation.invalid' }),
  lat: latitude,
  lng: longitude,
});

export const validatePlaceInput = (input) => validateWith(placeInputSchema, input);
