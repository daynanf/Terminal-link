## What does this PR do?

<!-- One or two sentences. -->

**Task(s):** T-x.x **Story:** US-0x **Requirements:** FRxx / NFR-x.x

## How to test it

<!-- Steps a reviewer can follow, e.g. "npm run dev, open /, deny location, see the banner". -->

## Screenshots (UI changes)

<!-- 360 px phone width AND desktop. Amharic AND English if text changed. -->

## Definition of Done (Agile spec §3.1). Tick every box or explain why not

- [ ] All acceptance criteria of the story/task pass, and they are covered by tests
- [ ] `npm run check` passes locally (format, lint, i18n, tests, build)
- [ ] Every new piece of interface text exists in **both** `en.json` and `am.json`
- [ ] Layout checked at **360 px** (Android Chrome or DevTools) and on desktop
- [ ] The passenger's location is **never** sent to the server (DevTools → Network checked, if this touches the map, locator or search)
- [ ] "© OpenStreetMap contributors" is visible on every map view (if this touches a map)
- [ ] No secrets, `.env`, personal data or raw field photos are committed
- [ ] README or `docs/api-reference.md` updated if behaviour or an endpoint changed

## Ethics check (Agile spec §6.4)

- [ ] Nothing in this change puts a passenger, an attendant or the public at risk (privacy, wrong data, exclusion)
