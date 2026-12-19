/**
 * Alternatives for a Closed terminal (FR10): the nearest Active terminals that serve one of the
 * same destinations. If no open terminal serves any of them, the nearest open terminals at all,
 * so the passenger is never left with only a closed stop.
 */
import { CLOSED_ALTERNATIVES_COUNT, TerminalStatus, withDistances } from '@terminallink/shared';

/**
 * @param {{ id: number, lat: number, lng: number, destinationIds?: number[] }} closed
 * @param {object[]} terminals  directory terminals
 * @returns {object[]} up to CLOSED_ALTERNATIVES_COUNT terminals, nearest to the closed one first
 */
export function closedAlternatives(closed, terminals, count = CLOSED_ALTERNATIVES_COUNT) {
  const destinationIds = new Set(closed.destinationIds ?? []);
  const active = terminals.filter((t) => t.status === TerminalStatus.Active && t.id !== closed.id);
  const sharing = active.filter((t) => t.destinationIds?.some((id) => destinationIds.has(id)));
  const candidates = sharing.length > 0 ? sharing : active;

  // Ranked by distance from the closed terminal; that distance is not the passenger's, so drop it.
  return withDistances(candidates, closed)
    .slice(0, count)
    .map(({ distanceM: _fromClosed, ...terminal }) => terminal);
}
