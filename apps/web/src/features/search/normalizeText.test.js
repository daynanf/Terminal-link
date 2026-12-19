import { describe, expect, it } from 'vitest';
import { normalizeText } from './normalizeText.js';

describe('normalizeText (T-4.1)', () => {
  it('lower-cases Latin text, removes accents and collapses spaces', () => {
    expect(normalizeText('  Café   MEGENAGNA ')).toBe('cafe megenagna');
  });

  it('turns punctuation, Latin and Ethiopic, into word breaks', () => {
    expect(normalizeText("Arat-Kilo (St. George's)")).toBe('arat kilo st george s');
    expect(normalizeText('መገናኛ፣ቦሌ። ፒያሳ፡')).toBe('መገናኛ ቦሌ ፒያሳ');
  });

  it.each([
    ['ሀ / ሐ / ኀ', 'ሐያት', 'ሀያት'],
    ['ሀ / ኀ in another vowel order', 'ኃይሌ', 'ሃይሌ'],
    ['ሰ / ሠ', 'ሠፈር', 'ሰፈር'],
    ['አ / ዐ', 'ዐዲስ', 'አዲስ'],
    ['ጸ / ፀ', 'ፀሐይ', 'ጸሀይ'],
    ['ሀ / ሃ', 'ሃያት', 'ሀያት'],
    ['አ / ኣ', 'ኣያት', 'አያት'],
  ])('treats the Ethiopic spellings %s as the same', (_name, a, b) => {
    expect(normalizeText(a)).toBe(normalizeText(b));
  });

  it('keeps letters that really differ apart', () => {
    expect(normalizeText('ቦሌ')).not.toBe(normalizeText('ቡሌ'));
    expect(normalizeText('ሰ')).not.toBe(normalizeText('ሸ'));
  });

  it('returns an empty string for empty input', () => {
    expect(normalizeText('')).toBe('');
    expect(normalizeText(null)).toBe('');
    expect(normalizeText(' ፣ - ')).toBe('');
  });
});
