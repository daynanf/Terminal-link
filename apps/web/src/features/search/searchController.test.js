import { beforeEach, describe, expect, it } from 'vitest';
import { ORIGIN, north, sampleDirectory, terminal } from '../../test/fixtures.js';
import { buildSearchIndex } from './searchIndex.js';
import { resolve, suggest } from './searchController.js';

let directory;
let index;

beforeEach(() => {
  directory = sampleDirectory();
  index = buildSearchIndex(directory);
});

const names = (suggestions) => suggestions.map((s) => s.nameEn);
const ids = (terminals) => terminals.map((t) => t.id);

describe('suggest (FR5, US-04 AC1)', () => {
  it('returns nothing below 2 characters', () => {
    expect(suggest(index, '')).toEqual([]);
    expect(suggest(index, 'b')).toEqual([]);
    expect(suggest(index, ' ቦ ')).toEqual([]);
  });

  it('matches the start of any word, ignoring case ("BOLE" -> DEV Bole, DEV Bole Old Stop)', () => {
    expect(names(suggest(index, 'BOLE'))).toEqual(['DEV Bole', 'DEV Bole Old Stop']);
  });

  it('groups suggestions as Destinations, Places, Terminals', () => {
    const groups = suggest(index, 'old').map((s) => s.group);
    expect(groups).toEqual(['destinations', 'terminals', 'terminals']);
    expect(suggest(index, 'stad')).toMatchObject([{ kind: 'place', nameEn: 'DEV Stadium' }]);
  });

  it('ranks word-start matches above "contains" matches', () => {
    // "port" starts no word of "DEV Old Airport" but is inside it; "Piassa" has no "port" at all.
    const extra = terminal({ id: 99, nameEn: 'DEV Port Road', nameAm: 'ዴቭ ወደብ መንገድ' });
    const withPort = buildSearchIndex({ ...directory, terminals: [...directory.terminals, extra] });
    const result = withPort.query('port');

    expect(result[0]).toMatchObject({ nameEn: 'DEV Port Road', tier: 0 });
    expect(result.slice(1).every((r) => r.tier === 1)).toBe(true);
  });

  it('returns at most 8 suggestions', () => {
    // Every fixture name starts with "DEV": 5 destinations + 2 places + 5 terminals = 12 matches.
    const result = suggest(index, 'dev');
    expect(result).toHaveLength(8);
    expect(result.map((s) => s.group)).toEqual([
      ...Array(5).fill('destinations'),
      'places',
      'places',
      'terminals',
    ]);
  });

  it('finds Amharic names and their spelling variants (ሐያት typed as ሀያት)', () => {
    expect(names(suggest(index, 'ሀያት'))).toEqual(['DEV Hayat Hospital']);
    expect(names(suggest(index, 'ቦሌ'))).toEqual(['DEV Bole', 'DEV Bole Old Stop']);
  });

  it('never suggests Draft terminals', () => {
    const draft = terminal({ id: 77, nameEn: 'DEV Hidden Draft', status: 'Draft' });
    const withDraft = buildSearchIndex({ ...directory, terminals: [draft] });
    expect(suggest(withDraft, 'hidden')).toEqual([]);
  });

  it('answers within 300 ms for 500 terminals (NFR-5.3)', () => {
    const many = Array.from({ length: 500 }, (_, i) =>
      terminal({ id: i + 1, nameEn: `DEV Terminal number ${i}`, nameAm: `ዴቭ ተርሚናል ቁጥር ${i}` }),
    );
    const big = buildSearchIndex({ ...directory, terminals: many });

    const started = performance.now();
    for (const text of ['dev', 'termi', 'ቁጥር', '49', 'number 12']) suggest(big, text);
    expect(performance.now() - started).toBeLessThan(300);
  });
});

describe('resolve (FR6, US-04 AC2)', () => {
  it('destination -> every Active terminal serving it, without Closed ones', () => {
    const result = resolve(directory, { kind: 'destination', id: 3 });
    expect(result.kind).toBe('destination');
    expect(ids(result.terminals)).toEqual([4, 2]); // alphabetical without a position
  });

  it('destination -> nearest first, with distances, when the position is known', () => {
    const result = resolve(directory, { kind: 'destination', id: 3 }, ORIGIN);
    expect(ids(result.terminals)).toEqual([2, 4]);
    expect(result.terminals.map((t) => t.distanceM)).toEqual([1500, 3500]);
  });

  it('destination served only by a Closed terminal -> the closed terminal and open alternatives (FR10)', () => {
    const result = resolve(directory, { kind: 'destination', id: 4 });

    expect(result.kind).toBe('destinationClosed');
    expect(result.closed).toMatchObject([{ id: 3, closedDate: '2026-10-01' }]);
    // No open terminal serves DEV Old Airport, so the nearest open terminals are offered.
    expect(ids(result.alternatives)).toEqual([1, 2, 4]);
  });

  it('destination nobody serves -> no result with the pilot hubs (FR7)', () => {
    const result = resolve(directory, { kind: 'destination', id: 5, nameEn: 'DEV Kality' });
    expect(result).toEqual({ kind: 'noResult', text: 'DEV Kality', hubs: directory.hubs });
  });

  it('terminal -> opens that terminal', () => {
    expect(resolve(directory, { kind: 'terminal', id: 2 })).toEqual({
      kind: 'terminal',
      terminalId: 2,
    });
  });
});

describe('resolve a place (T-5.2, US-05)', () => {
  it('returns Active terminals within 2 km of the place, distances from the place', () => {
    // DEV Stadium is 1000 m north of the origin: Piassa South is 500 m away, Piassa North 600 m,
    // Megenagna Bay 2500 m (too far); the closed Old Airport Stop is left out.
    const result = resolve(directory, { kind: 'place', id: 1 }, north(8000));

    expect(result).toMatchObject({ kind: 'place', radiusM: 2000 });
    expect(ids(result.terminals)).toEqual([2, 1]);
    expect(result.terminals.map((t) => t.distanceM)).toEqual([500, 600]);
  });

  it('returns an empty list when no open terminal is within 2 km of the place', () => {
    const result = resolve(directory, { kind: 'place', id: 2 });
    expect(result).toMatchObject({ kind: 'place', terminals: [] });
  });

  it('unknown selection -> no result', () => {
    expect(resolve(directory, { kind: 'place', id: 404, nameEn: 'x' }).kind).toBe('noResult');
  });
});
