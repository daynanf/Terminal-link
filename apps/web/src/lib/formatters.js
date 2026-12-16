/**
 * Display formatting shared by the map list, the detail card and search results.
 * Owner: T-3.1 (Hubeib Endris).
 *
 * TODO(T-3.1):
 *  - formatDistance(metres, language): "300 m" below 1 km, "1.4 km" above (FR2 shows metres).
 *  - formatDate(isoDate, language): "12 Nov 2026" in English (NFR-2.4). The Ethiopian-calendar
 *    format for Amharic is planned with US-06; use the Gregorian format until then.
 */
export function formatDistance(metres) {
  void metres;
  throw new Error('Not implemented: formatDistance (T-3.1)');
}

export function formatDate(isoDate) {
  void isoDate;
  throw new Error('Not implemented: formatDate (T-3.1)');
}
