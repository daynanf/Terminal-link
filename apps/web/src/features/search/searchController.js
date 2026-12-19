/**
 * SearchController (SRS Figure 3.6, control class): suggest(index, text), resolve(directory, selection).
 * Everything runs on the device against the downloaded directory (no request per keystroke).
 *
 * suggest: [] below SEARCH_MIN_CHARS characters; otherwise the best SEARCH_MAX_SUGGESTIONS matches,
 *   grouped in the order Destinations, Places, Terminals (FR5).
 * resolve (FR6):
 *   - destination -> every Active terminal serving it (nearest first when the position is known);
 *     served only by Closed terminals -> those, with "Closed since" and alternatives (FR10);
 *   - place (T-5.2) -> Active terminals within PLACE_SEARCH_RADIUS_M OF THE PLACE, with distances
 *     from the place: the passenger may be searching from somewhere else, or without a position;
 *   - terminal    -> { kind: 'terminal', terminalId } so the page opens the detail card;
 *   - nothing     -> noResult(): the text and the pilot hubs (FR7).
 */
import {
  PLACE_SEARCH_RADIUS_M,
  SEARCH_MAX_SUGGESTIONS,
  SEARCH_MIN_CHARS,
  TerminalStatus,
  withDistances,
} from '@terminallink/shared';
import { closedAlternatives } from '../terminal-detail/closedAlternatives.js';
import { groupRank } from './searchIndex.js';

/**
 * @param {ReturnType<import('./searchIndex.js').buildSearchIndex>} index
 * @param {string} text
 * @returns {Array<{ kind: string, group: string, id: number, nameEn: string, nameAm: string }>}
 */
export function suggest(index, text) {
  if (Array.from(text?.trim() ?? '').length < SEARCH_MIN_CHARS) return [];
  return index
    .query(text)
    .slice(0, SEARCH_MAX_SUGGESTIONS)
    .sort((a, b) => groupRank(a.group) - groupRank(b.group)) // stable: keeps the rank in a group
    .map(({ tier: _tier, ...suggestion }) => suggestion);
}

/** FR7: nothing matched. The UI lists the pilot hubs so the passenger knows what is covered. */
export function noResult(directory, text) {
  return { kind: 'noResult', text, hubs: directory.hubs };
}

/** Nearest first when the position is known, otherwise alphabetical. */
function ordered(terminals, position) {
  if (position) return withDistances(terminals, position);
  return [...terminals].sort((a, b) => a.nameEn.localeCompare(b.nameEn));
}

function resolveDestination(directory, destinationId, position) {
  const destination = directory.destinations.find((d) => d.id === destinationId);
  if (!destination) return null;
  const serving = directory.terminals.filter((t) => t.destinationIds?.includes(destinationId));
  const active = serving.filter((t) => t.status === TerminalStatus.Active);
  const closed = serving.filter((t) => t.status === TerminalStatus.Closed);

  if (active.length > 0) {
    return { kind: 'destination', destination, terminals: ordered(active, position) };
  }
  if (closed.length > 0) {
    return {
      kind: 'destinationClosed',
      destination,
      closed: ordered(closed, position),
      alternatives: closedAlternatives(closed[0], directory.terminals),
    };
  }
  return null;
}

function resolvePlace(directory, placeId) {
  const place = directory.places.find((p) => p.id === placeId);
  if (!place) return null;
  const active = directory.terminals.filter((t) => t.status === TerminalStatus.Active);
  return {
    kind: 'place',
    place,
    radiusM: PLACE_SEARCH_RADIUS_M,
    terminals: withDistances(active, place).filter((t) => t.distanceM <= PLACE_SEARCH_RADIUS_M),
  };
}

/**
 * @param {object} directory  the downloaded directory
 * @param {{ kind: 'destination' | 'place' | 'terminal', id: number, nameEn?: string }} selection
 * @param {{ lat: number, lng: number } | null} [position]  passenger position, if known
 */
export function resolve(directory, selection, position = null) {
  let result = null;
  if (selection.kind === 'destination') {
    result = resolveDestination(directory, selection.id, position);
  } else if (selection.kind === 'place') {
    result = resolvePlace(directory, selection.id);
  } else if (selection.kind === 'terminal') {
    const exists = directory.terminals.some((t) => t.id === selection.id);
    result = exists ? { kind: 'terminal', terminalId: selection.id } : null;
  }
  return result ?? noResult(directory, selection.nameEn ?? '');
}
