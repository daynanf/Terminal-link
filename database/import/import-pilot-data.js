/**
 * Imports the pilot data files in database/data/pilot into PostgreSQL.
 *   npm run db:import -- --dry-run     validate only, write nothing
 *   npm run db:import                  insert / update
 *
 * Owners: T-1.5 (Biniam Wale); places part T-5.1 (Hubeib Endris).
 *
 * Input files (UTF-8, GeoJSON coordinates are [longitude, latitude]):
 *   hubs.json            [{ "nameEn": "Piassa", "nameAm": "ፒያሳ" }, ...]
 *   destinations.json    [{ "nameEn": "Megenagna", "nameAm": "መገናኛ" }, ...]
 *   terminals.geojson    FeatureCollection; each Feature.properties:
 *       nameEn, nameAm, hub (nameEn of a hub), locationDescriptionEn, locationDescriptionAm,
 *       lastVerifiedDate (YYYY-MM-DD), verificationSource ("FieldVisit" | "OpenDataImport"),
 *       status ("Active" | "Closed" | "Draft"), closedDate,
 *       servedDestinations: [{ "destination": "Megenagna", "boardingNoteEn": "...", "boardingNoteAm": "..." }]
 *   places.geojson       FeatureCollection; properties: nameEn, nameAm, type ("Neighbourhood" | "Landmark")
 *
 * Rules:
 *  - validate every terminal with validateTerminalInput() from @terminallink/shared; print ALL errors with
 *    the file and feature number, and import nothing if any record is invalid;
 *  - GTFS-derived or other open-data points: verificationSource OpenDataImport => status Draft (FR27, BR-15);
 *  - match existing rows by nameEn so the import can be re-run without duplicates;
 *  - one transaction for the whole import (all or nothing).
 *
 * TODO(T-1.5): implement.
 */
console.error('Not implemented yet: pilot data import (T-1.5).');
process.exit(1);
