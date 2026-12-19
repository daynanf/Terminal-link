/**
 * Picks the text for the interface language from an object with English and Amharic fields
 * (nameEn / nameAm, locationDescriptionEn / locationDescriptionAm, ...). Falls back to English
 * when the Amharic text is missing, so the page never shows an empty label.
 */
import { Language } from '@terminallink/shared';

/**
 * @param {Record<string, unknown> | null | undefined} item
 * @param {string} language  i18n language code ('en' or 'am')
 * @param {string} [field]   field prefix, default 'name'
 * @returns {string}
 */
export function localized(item, language, field = 'name') {
  if (!item) return '';
  const amharic = item[`${field}Am`];
  if (language === Language.Amharic && amharic) return amharic;
  return item[`${field}En`] ?? amharic ?? '';
}
