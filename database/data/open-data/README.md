# Open-data drafts for the pilot area (T-1.5)

These four files hold a **starting list of terminals to visit**. They are taken from open data and
were not observed by the team. Every terminal imports as **Draft** (`verificationSource`
`OpenDataImport`), and passengers never see a Draft (FR27, BR-15). A terminal goes Active only after
a field visit confirms it in the admin editor.

| File                | Content                                                                   |
| ------------------- | ------------------------------------------------------------------------- |
| `hubs.json`         | The 5 pilot hubs: Piassa, Arat Kilo, Megenagna, Mexico, Bole              |
| `destinations.json` | Destinations served by the terminals below, in English and Amharic        |
| `terminals.geojson` | Boarding points within 1.2 km of a hub, each with its destinations        |
| `places.geojson`    | Neighbourhoods and light-rail stations within 3 km of a hub (search, FR6) |

## Sources and licence

- [AddisMap Transit GTFS](https://github.com/AddisMap/AddisMapTransit-gtfs) (minibus routes),
  built from OpenStreetMap. Each trip's first stop is a boarding point, and its headsign is a
  destination.
- [OpenStreetMap](https://www.openstreetmap.org/) taxi ranks near the hubs, picked by hand in
  [`names.js`](../../import/open-data/names.js), plus neighbourhood and station names for places.

Both are under the **ODbL**: "© OpenStreetMap contributors / AddisMapTransit.com". The map already
shows the OpenStreetMap credit on every view. AddisMap asks users of its data to write to
info@addismap.com. The team should send them a short note about this student project.

Each terminal's `locationDescriptionEn` names its source: OpenStreetMap node IDs and AddisMap route
numbers. Use them to look the point up on openstreetmap.org before a visit. Overwrite the
description with what you see on site.

## Rebuild and import

```powershell
npm run db:build-open-data -- --refresh          # download the sources again and rebuild the files
npm run db:import -- --dir data/open-data --dry-run
npm run db:import -- --dir data/open-data        # insert / update, matched by English name
```

Without `--refresh`, the builder reuses the copy in `raw/`, which Git ignores. The builder stops on
any name it does not know and tells you to add it to `names.js`, with its Amharic spelling.

## Review checklist (field visit)

- [ ] **Amharic names.** Spellings from OpenStreetMap were kept. The rest were transliterated by
      hand, and the least certain are marked `review: true` in `names.js` (Lukanda, Welete, Kiyab
      Cafe). A native speaker checks every name.
- [ ] **Position.** Is the boarding spot where the pin is? Move the pin in the editor if not.
- [ ] **Duplicates.** Some nearby points may be one terminal: an OpenStreetMap rank and an AddisMap
      stop, or two AddisMap stops. Points within 50 m that share a destination were already
      merged. Merge the rest by editing one record and closing the other.
- [ ] **Destinations.** Remove destinations that no longer run, and add missing ones.
- [ ] **Photo, boarding notes, date.** Then set the source to Field visit and the status to Active.
