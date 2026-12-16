/**
 * Text normalisation for bilingual search (FR5). Owner: T-4.1 (Gebremariam Godad).
 *
 * TODO(T-4.1):
 *  - Latin: lower-case, trim, collapse spaces, remove accents (NFD + strip combining marks).
 *  - Ethiopic: treat letters that sound the same as equal so "ሀ/ሐ/ኀ", "ሰ/ሠ", "አ/ዐ", "ጸ/ፀ" (and their
 *    vowel orders) match each other - people spell place names both ways.
 *  - Split into words for "match the beginning of any word" (FR5).
 */
export function normalizeText(text) {
  void text;
  throw new Error('Not implemented: normalizeText (T-4.1)');
}
