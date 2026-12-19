/**
 * Validation for a destination (FR26): both names required, Amharic in Ethiopic script.
 */
import { z } from 'zod';
import { nameAm, nameEn } from './fields.js';
import { validateWith } from './issues.js';

export const destinationInputSchema = z.object({ nameEn, nameAm });

export const validateDestinationInput = (input) => validateWith(destinationInputSchema, input);
