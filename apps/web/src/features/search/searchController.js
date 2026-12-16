/**
 * SearchController (SRS Figure 3.6, control class): suggest(text, language), resolve(selection).
 *
 * Owners: suggest + destination/terminal resolution T-4.1 (Gebremariam Godad);
 *         place resolution T-5.2 (Gebremariam Godad).
 * Tests: searchController.test.js (T-4.4, Dagmawi Tesfu).
 *
 * suggest(index, text): [] when text has fewer than SEARCH_MIN_CHARS characters; otherwise at most
 *   SEARCH_MAX_SUGGESTIONS results grouped in the order Destinations, Places, Terminals (FR5).
 * resolve(directory, selection, position?) (FR6):
 *   - destination -> every Active terminal serving it (+ distance if position known);
 *     if it is served only by Closed terminals -> those with closedDate + up to CLOSED_ALTERNATIVES_COUNT
 *     nearest Active terminals serving the same destinations (FR10);
 *   - place (T-5.2) -> Active terminals within PLACE_SEARCH_RADIUS_M of the PLACE, distances from the place;
 *   - terminal -> { kind: 'terminal', terminalId } so the page opens the detail card.
 * No result (FR7): { kind: 'noResult', text, hubs } so the UI can list the pilot hubs.
 */
export function suggest(index, text) {
  void index;
  void text;
  throw new Error('Not implemented: suggest (T-4.1)');
}

export function resolve(directory, selection, position) {
  void directory;
  void selection;
  void position;
  throw new Error('Not implemented: resolve (T-4.1 / T-5.2)');
}
