import { Freshness, TerminalStatus } from '@terminallink/shared';

/** Which marker a terminal gets: 'closed', 'outdated' (may be outdated) or 'active'. */
export function markerKind(terminal) {
  if (terminal.status === TerminalStatus.Closed) return 'closed';
  if (terminal.freshness === Freshness.MayBeOutdated) return 'outdated';
  return 'active';
}
