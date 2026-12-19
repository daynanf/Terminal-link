/**
 * In-memory bilingual search index, built ONCE from the directory (T-4.1). No external geocoder
 * (US-05 AC2): every name searched is in the directory already on the phone.
 *
 * Ranking (Agile T-4.1): names where the text matches the START OF A WORD come first ("megen" ->
 * "Megenagna", "old" -> "Old Airport"), then names that merely contain it ("enag" -> "Megenagna").
 * 500 terminals plus destinations and places is a few thousand short strings: a linear scan answers
 * well within NFR-5.3 (300 ms) on a low-end phone.
 */
import { SearchGroup, TerminalStatus } from '@terminallink/shared';
import { normalizeText } from './normalizeText.js';

export const MatchTier = Object.freeze({ WordStart: 0, Contains: 1 });

const GROUP_ORDER = [SearchGroup.Destinations, SearchGroup.Places, SearchGroup.Terminals];
export const groupRank = (group) => GROUP_ORDER.indexOf(group);

function entry(kind, group, item) {
  return {
    kind,
    group,
    id: item.id,
    nameEn: item.nameEn,
    nameAm: item.nameAm,
    keys: [normalizeText(item.nameEn), normalizeText(item.nameAm)].filter(Boolean),
  };
}

/** Best tier for which one of the keys matches `text` (already normalised), or null. */
function matchTier(keys, text) {
  let best = null;
  for (const key of keys) {
    if (key.startsWith(text) || key.includes(` ${text}`)) return MatchTier.WordStart;
    if (key.includes(text)) best = MatchTier.Contains;
  }
  return best;
}

/**
 * @param {{ destinations: object[], places: object[], terminals: object[] }} directory
 */
export function buildSearchIndex({ destinations = [], places = [], terminals = [] }) {
  const entries = [
    ...destinations.map((d) => entry('destination', SearchGroup.Destinations, d)),
    ...places.map((p) => entry('place', SearchGroup.Places, p)),
    ...terminals
      .filter((t) => t.status !== TerminalStatus.Draft) // never searchable by passengers
      .map((t) => entry('terminal', SearchGroup.Terminals, t)),
  ];

  return {
    size: entries.length,
    /**
     * @param {string} text  raw text typed by the passenger
     * @returns {Array<{ kind, group, id, nameEn, nameAm, tier }>} best matches first
     */
    query(text) {
      const needle = normalizeText(text);
      if (!needle) return [];
      const matches = [];
      for (const { keys, ...rest } of entries) {
        const tier = matchTier(keys, needle);
        if (tier !== null) matches.push({ ...rest, tier });
      }
      return matches.sort(
        (a, b) =>
          a.tier - b.tier ||
          groupRank(a.group) - groupRank(b.group) ||
          a.nameEn.localeCompare(b.nameEn),
      );
    },
  };
}
