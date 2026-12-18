# Sprint 1: sprint review demo script (T-5.4)

Owner: **Dagmawi Tesfu**. Status: draft, pending implementation and rehearsal.

Goal: demonstrate how an administrator records verified taxi terminals and passengers find them
by GPS or bilingual search and open terminal details. Only US-01 through US-05 are in scope.

## Preparation

- Confirm the HTTPS staging app, API and database are running; record the staging URL and tested commit.
- Arrange an authorized demo administrator account; never display its password.
- Use verified, approved pilot records and photos with no faces or number plates. Use clearly marked
  DEV fixtures only in an isolated development database, not in the public directory on staging.
- Identify destinations, places, a Closed terminal and a record older than 90 days for the demo.
  If a scenario cannot be demonstrated on staging, use an isolated test environment and label it.
- Prepare browser geolocation overrides for each radius scenario, without recording a real passenger's
  location. Open DevTools Network and enable Preserve log.
- Rehearse with desktop and a 360 px mobile viewport. Confirm both language versions using browser
  language settings; the visible language toggle belongs to a later sprint.

## Demonstration (approximately 10 minutes)

1. **US-01 — Admin entry (2 min).** Sign in, submit a complete field-verified terminal record with
   both names, valid coordinates, destination, photo, verification date and source. Reload the
   passenger map to verify visibility. Demonstrate invalid fields without saving and confirm an
   open-data import stays Draft and is invisible to passengers. Use an isolated database for
   changes unless the team authorizes the staging record. Sign out.
2. **US-02 — Nearby terminals (2 min).** Explain the location request, allow it and show the position
   marker and Active terminal list sorted by distance within 2 km. With prepared test positions,
   show the 5 km fallback and then the three nearest results with the outside-pilot message.
3. **US-02 — Privacy (1 min).** Inspect the TerminalLink requests in DevTools; verify no passenger
   coordinates occur in a URL, header or body. Show the directory request and its response.
   Distinguish public terminal coordinates from passenger coordinates.
4. **US-03 — Details (1 min).** Open a marker or list item. Show both names, hub, location
   description, served destinations, boarding notes, photo and date, status, verification date and
   source, and distance when known. Show the textual outdated warning on an appropriate record.
   Verify map credits and the non-official service notice.
5. **US-04 — Search (2 min).** Enter at least two characters in either language. Verify at most eight
   suggestions grouped as Destinations, Places and Terminals. Choose a real destination and show
   its Active terminals. Enter a deliberately unmatched query and show pilot hub suggestions.
   Select a Closed result and show its closing date and up to three eligible Active alternatives.
6. **US-05 — Location-off search (1 min).** Deny location (and separately rehearse a 10-second
   timeout). Show the location-unavailable banner, then select a place from the internal bilingual
   list. Verify only Active terminals within 2 km appear with distance from the place.
7. **Wrap-up (1 min).** Show the English and Amharic passenger guides, actual automated test results,
   T-5.5 usability findings when available, and any unfinished work without claiming it passed.

## Review record

Complete this section after the rehearsal; do not mark a check as passed without evidence.

- Staging URL and tested commit:
- Presenters (confirm with team):
- Actual automated test command and result:
- Privacy network inspection result (no real coordinates in saved evidence):
- Mobile and desktop layout check:
- Map credit and disclaimer check:
- Language review (including native-speaker Amharic review):
- Observed issues, blockers and follow-up owners:
- Peer review and sprint review outcome:

Traceability: Agile Product Specification v1.0, sections 2.1 and 3.1–3.2; SRS v1.0,
FR1–FR11, FR21, FR26–FR27, NFR-3.2, NFR-7.3 and NFR-10.2.
