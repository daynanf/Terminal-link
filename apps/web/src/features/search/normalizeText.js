/**
 * Text normalisation for bilingual search (FR5, T-4.1). The same function is applied to the names
 * in the index and to what the passenger types, so both sides compare in one form.
 *
 *  - Latin: lower case, accents removed ("Café" -> "cafe").
 *  - Ethiopic: letters that sound the same are written several ways, and people use them
 *    interchangeably in place names. Each family is folded onto one form, keeping the vowel order:
 *      ሐ, ኀ -> ሀ     ሠ -> ሰ     ዐ -> አ     ፀ -> ጸ
 *    and the 4th-order "ha"/"a" forms that sound like the 1st order: ሃ -> ሀ, ኣ -> አ.
 *  - Punctuation (Latin and Ethiopic ፡ ። ፣ ...) becomes a word break; spaces are collapsed.
 */

/** [first code point of the variant family, first code point of the canonical family] */
const ETHIOPIC_FAMILIES = [
  [0x1210, 0x1200], // ሐ -> ሀ
  [0x1280, 0x1200], // ኀ -> ሀ
  [0x1220, 0x1230], // ሠ -> ሰ
  [0x12d0, 0x12a0], // ዐ -> አ
  [0x1340, 0x1338], // ፀ -> ጸ
];
const FAMILY_SIZE = 7; // the seven vowel orders

const SAME_SOUND = new Map([
  [0x1203, 0x1200], // ሃ -> ሀ
  [0x12a3, 0x12a0], // ኣ -> አ
]);

function foldEthiopic(codePoint) {
  for (const [variant, canonical] of ETHIOPIC_FAMILIES) {
    if (codePoint >= variant && codePoint < variant + FAMILY_SIZE) {
      codePoint = canonical + (codePoint - variant);
      break;
    }
  }
  return SAME_SOUND.get(codePoint) ?? codePoint;
}

/**
 * @param {string | null | undefined} text
 * @returns {string} normalised text, words separated by single spaces
 */
export function normalizeText(text) {
  if (!text) return '';
  const folded = Array.from(text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase(), (ch) =>
    String.fromCodePoint(foldEthiopic(ch.codePointAt(0))),
  ).join('');
  return folded.replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}
