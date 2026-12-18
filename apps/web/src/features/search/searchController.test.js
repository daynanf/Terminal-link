import { afterEach, describe, expect, it, vi } from 'vitest';
import { SEARCH_MAX_SUGGESTIONS, SearchGroup, TerminalStatus } from '@terminallink/shared';
import { buildSearchIndex } from './searchIndex.js';
import { suggest, resolve } from './searchController.js';

// Owner: T-4.4 (Dagmawi Tesfu). US-04, US-05, FR5–FR7, FR10.
// All names and coordinates below are synthetic DEV fixtures, not real terminal records.
// Draft contract assumptions to confirm with T-4.1/T-5.2:
// suggestions are { group, id }, destination/place results expose terminals,
// and closed results expose closedTerminals and alternatives.
// Selections of known entries are taken from the real suggestions to avoid inventing their shape.
const center = { lat: 9.02, lng: 38.76 };
const hubs = [{ id: 1, nameEn: 'DEV Pilot Hub', nameAm: 'ዴቭ የሙከራ ማዕከል' }];

const destinations = [
  { id: 11, nameEn: 'DEV Megenagna', nameAm: 'ዴቭ መገናኛ' },
  { id: 12, nameEn: 'DEV Haya', nameAm: 'ዴቭ ሐያ' },
  { id: 13, nameEn: 'DEV Closed Route', nameAm: 'ዴቭ የተዘጋ መስመር' },
  { id: 14, nameEn: 'DEV Shared Route', nameAm: 'ዴቭ ተመሳሳይ መስመር' },
  { id: 15, nameEn: 'DEV Selam', nameAm: 'ዴቭ ሠላም' },
];

const places = [
  { id: 21, nameEn: 'DEV Piassa', nameAm: 'ዴቭ ፒያሳ', type: 'Neighbourhood', ...center },
];

function terminal(id, offset, destinationIds, status = TerminalStatus.Active) {
  return {
    id,
    nameEn: `DEV Terminal ${id}`,
    nameAm: 'ዴቭ ተርሚናል',
    hubId: 1,
    lat: center.lat + offset,
    lng: center.lng,
    destinationIds,
    status,
    closedDate: status === TerminalStatus.Closed ? '2026-01-01' : null,
  };
}

function directory() {
  return {
    hubs,
    destinations,
    places,
    settings: { nearbyRadiusM: 2000, widenedRadiusM: 5000, freshnessDays: 90 },
    terminals: [
      terminal(31, 0.005, [11, 14]),
      terminal(32, 0.01, [11, 14]),
      terminal(33, 0.03, [11, 14]),
      terminal(34, 0.04, [14]),
      terminal(35, 0.001, [11], TerminalStatus.Draft),
      terminal(36, 0, [13, 14], TerminalStatus.Closed),
      terminal(37, 0.002, [12]),
    ],
  };
}

function resultIds(entries) {
  return entries.map((entry) => entry.id);
}

function select(data, text, group, id) {
  const matches = suggest(buildSearchIndex(data), text);
  const selection = matches.find((entry) => entry.group === group && entry.id === id);
  expect(selection).toBeDefined();
  return selection;
}

afterEach(() => vi.restoreAllMocks());

describe('suggest', () => {
  it('returns nothing for fewer than 2 characters', () => {
    const index = buildSearchIndex(directory());
    for (const query of ['', 'M', 'መ']) {
      expect(suggest(index, query)).toEqual([]);
    }
  });

  it('returns at most 8 suggestions grouped as Destinations, Places, Terminals', () => {
    const data = directory();
    const index = buildSearchIndex(data);
    const results = suggest(index, 'DEV');
    expect(results).toHaveLength(SEARCH_MAX_SUGGESTIONS);
    const groups = results.map((entry) => entry.group);
    const order = [SearchGroup.Destinations, SearchGroup.Places, SearchGroup.Terminals];
    expect(groups).toEqual([...groups].sort((a, b) => order.indexOf(a) - order.indexOf(b)));
    expect(groups).toEqual(expect.arrayContaining(order));
    expect(results).not.toContainEqual(
      expect.objectContaining({ group: SearchGroup.Terminals, id: 35 }),
    );
  });

  it('matches English names case-insensitively at the start of any word ("megen" -> Megenagna)', () => {
    const index = buildSearchIndex(directory());
    expect(suggest(index, 'mEgEn')).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ group: SearchGroup.Destinations, id: 11 }),
      ]),
    );
  });

  it('matches Amharic input ("መገና" -> መገናኛ) and spelling variants (ሀ/ሐ/ኀ, ሰ/ሠ)', () => {
    const index = buildSearchIndex(directory());
    const cases = [
      ['መገና', 11],
      ['ሀያ', 12],
      ['ሐያ', 12],
      ['ኀያ', 12],
      ['ሰላ', 15],
    ];
    for (const [query, id] of cases) {
      expect(suggest(index, query)).toEqual(
        expect.arrayContaining([expect.objectContaining({ group: SearchGroup.Destinations, id })]),
      );
    }
  });

  it('matches places in both languages using only the internal directory (US-05 AC2)', () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockRejectedValue(new Error('Unexpected network'));
    const index = buildSearchIndex(directory());
    for (const query of ['piassa', 'ፒያሳ']) {
      expect(suggest(index, query)).toEqual(
        expect.arrayContaining([expect.objectContaining({ group: SearchGroup.Places, id: 21 })]),
      );
    }
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('ranks a word-prefix match above a contains match', () => {
    const data = directory();
    data.destinations = [
      { id: 101, nameEn: 'DEV Xmegen', nameAm: 'ዴቭ ሙከራ' },
      { id: 102, nameEn: 'DEV Megenagna', nameAm: 'ዴቭ መገናኛ' },
    ];
    const matches = suggest(buildSearchIndex(data), 'megen');
    expect(resultIds(matches)).toEqual([102, 101]);
  });
});

describe('resolve', () => {
  it('destination -> every Active terminal serving it', () => {
    const data = directory();
    const choice = select(data, 'megen', SearchGroup.Destinations, 11);
    const result = resolve(data, choice);
    expect(resultIds(result.terminals).sort((a, b) => a - b)).toEqual([31, 32, 33]);
  });

  it('place -> Active terminals within 2 km of the place, distances from the place (T-5.2)', () => {
    const data = directory();
    const choice = select(data, 'piassa', SearchGroup.Places, 21);
    // The provided passenger position deliberately differs from the selected place.
    const result = resolve(data, choice, { lat: 9.08, lng: 38.8 });
    expect(resultIds(result.terminals).sort((a, b) => a - b)).toEqual([31, 32, 37]);
    const entry = result.terminals.find((item) => item.id === 31);
    // 0.005 degrees of latitude is about 556 m; allow 1% tolerance.
    expect(Math.abs(entry.distanceM - 555.97) / 555.97).toBeLessThan(0.01);
  });

  it('no match -> noResult with the pilot hub list (FR7)', () => {
    const data = directory();
    const text = 'DEV nonexistent query';
    expect(suggest(buildSearchIndex(data), text)).toEqual([]);
    // Proposed missing-selection shape: confirm with the controller owner.
    expect(resolve(data, { group: SearchGroup.Destinations, id: -1, text })).toMatchObject({
      kind: 'noResult',
      text,
      hubs: data.hubs,
    });
  });

  it('destination served only by a Closed terminal -> "Closed since" + 3 nearest Active alternatives (FR10)', () => {
    const data = directory();
    const choice = select(data, 'closed', SearchGroup.Destinations, 13);
    const result = resolve(data, choice);
    // Result key names are provisional until the controller owner confirms the contract.
    expect(result.closedTerminals).toEqual(
      expect.arrayContaining([expect.objectContaining({ id: 36, closedDate: '2026-01-01' })]),
    );
    expect(resultIds(result.alternatives)).toEqual([31, 32, 33]);
  });

  it('terminal selection opens its detail card (FR6)', () => {
    const data = directory();
    const choice = select(data, '31', SearchGroup.Terminals, 31);
    expect(resolve(data, choice)).toMatchObject({ kind: 'terminal', terminalId: 31 });
  });
});
