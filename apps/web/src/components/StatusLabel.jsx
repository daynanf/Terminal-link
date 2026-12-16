/**
 * Text + colour label for terminal states: "May be outdated", "Closed since <date>" (FR8, FR10, US-03).
 * NFR-2.5: the text must always be present; colour alone is never enough.
 * Owner: T-3.1 (Hubeib Endris). Reused by TerminalList (T-2.2) and SearchResults (T-4.2).
 *
 * TODO(T-3.1): props { status, freshness, closedDate }; render nothing for an up-to-date Active terminal.
 */
export function StatusLabel() {
  return null;
}
