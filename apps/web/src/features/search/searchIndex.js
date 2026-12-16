/**
 * In-memory bilingual search index built ONCE from the directory (no external geocoder, US-05 AC2).
 * Owner: T-4.1 (Gebremariam Godad).
 *
 * TODO(T-4.1): buildSearchIndex({ destinations, places, terminals }) storing normalised nameEn + nameAm
 * words for each entry; query(text) -> ranked matches: word-prefix matches first, then "contains"
 * matches (Agile T-4.1). Must answer within NFR-5.3 (300 ms) for 500 terminals on a 2 GB phone.
 */
export function buildSearchIndex(directory) {
  void directory;
  throw new Error('Not implemented: buildSearchIndex (T-4.1)');
}
