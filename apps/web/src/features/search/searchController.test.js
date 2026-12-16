import { describe, it } from 'vitest';

// Owner: T-4.4 (Dagmawi Tesfu). Covers US-04 and US-05.
describe('suggest', () => {
  it.todo('returns nothing for fewer than 2 characters');
  it.todo('returns at most 8 suggestions grouped as Destinations, Places, Terminals');
  it.todo(
    'matches English names case-insensitively at the start of any word ("megen" -> Megenagna)',
  );
  it.todo('matches Amharic input ("መገና" -> መገናኛ) and spelling variants (ሀ/ሐ/ኀ, ሰ/ሠ)');
});

describe('resolve', () => {
  it.todo('destination -> every Active terminal serving it');
  it.todo('place -> Active terminals within 2 km of the place, distances from the place (T-5.2)');
  it.todo('no match -> noResult with the pilot hub list (FR7)');
  it.todo(
    'destination served only by a Closed terminal -> "Closed since" + 3 nearest Active alternatives (FR10)',
  );
});
