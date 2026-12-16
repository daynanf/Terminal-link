/**
 * Allowed values from the SRS data dictionary (Tables 3.20 to 3.22).
 * The same strings are stored in PostgreSQL (CHECK constraints) and returned by the API,
 * so the database, the API and the UI can never disagree on spelling.
 */

/** Terminal life cycle (SRS Figure 3.23). Draft is never shown to passengers. */
export const TerminalStatus = Object.freeze({
  Draft: 'Draft',
  Active: 'Active',
  Closed: 'Closed',
});

/** Where a terminal's information comes from (FR27). ApprovedReport also stores the report reference. */
export const VerificationSource = Object.freeze({
  FieldVisit: 'FieldVisit',
  ApprovedReport: 'ApprovedReport',
  OpenDataImport: 'OpenDataImport',
});

/** Freshness label (FR8, FR31). "May be outdated" must be shown as text, not only colour (NFR-2.5). */
export const Freshness = Object.freeze({
  Verified: 'Verified',
  MayBeOutdated: 'MayBeOutdated',
});

/** Gazetteer entry type (FR26, US-05). */
export const PlaceType = Object.freeze({
  Neighbourhood: 'Neighbourhood',
  Landmark: 'Landmark',
});

/** Search suggestion groups, in display order (FR5). */
export const SearchGroup = Object.freeze({
  Destinations: 'destinations',
  Places: 'places',
  Terminals: 'terminals',
});

/** Interface languages (FR33). Adding a third language = add a code here + a locale file (NFR-8.3). */
export const Language = Object.freeze({
  English: 'en',
  Amharic: 'am',
});
