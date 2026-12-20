# TerminalLink API reference (Sprint 1)

Base path: `/api/v1`. All bodies are JSON (UTF-8) unless stated. This file is the **contract** between
the web app and the API (NFR-3.3): change it in the same pull request as the code, and tell the people
on the other side of the contract.

- Dates: `YYYY-MM-DD` strings. Date-times: ISO 8601 UTC (`2026-12-01T08:10:00Z`).
- Coordinates: `lat` and `lng` as numbers with up to 6 decimals.
- Names: always both `nameEn` and `nameAm`; the client picks the one for the current language.
- Enum values: exactly as in [`packages/shared/src/enums.js`](../packages/shared/src/enums.js).

## Errors

Every error uses the same body:

```json
{
  "error": {
    "code": "VALIDATION_FAILED",
    "message": "One or more fields are invalid.",
    "fields": [
      { "field": "nameAm", "messageKey": "validation.required" },
      {
        "field": "locationDescriptionEn",
        "messageKey": "validation.tooLong",
        "params": { "max": 300 }
      }
    ]
  }
}
```

| Status | `code`                | When                                                             |
| ------ | --------------------- | ---------------------------------------------------------------- |
| 400    | `BAD_REQUEST`         | Malformed request, e.g. location parameters on public routes     |
| 401    | `UNAUTHORIZED`        | Admin route without a signed-in administrator                    |
| 401    | `INVALID_CREDENTIALS` | Sign-in failed, for any reason (wrong email, password, locked)   |
| 404    | `NOT_FOUND`           | Unknown route or record (Draft terminals are 404 for the public) |
| 413    | `PAYLOAD_TOO_LARGE`   | Body above 100 KB, or photo above 5 MB (field `photo`)           |
| 422    | `VALIDATION_FAILED`   | Field errors; `fields[].messageKey` is an i18n key               |
| 500    | `INTERNAL_ERROR`      | Anything else (details only in the server log)                   |

`fields[].field` is the input path, with array indexes: `servedDestinations.0.destinationId`. Only the
first problem of each field is returned. `params` is present only when the message needs a value
(`validation.tooLong` → `{ "max": n }`).

The message keys (translated in `apps/web/src/i18n/locales/*.json`, section `validation`):

| `messageKey`                      | Meaning                                             |
| --------------------------------- | --------------------------------------------------- |
| `validation.required`             | Missing or empty                                    |
| `validation.invalid`              | Wrong type or not an allowed value                  |
| `validation.number`               | Not a number (coordinates)                          |
| `validation.outsideAddisAbaba`    | Coordinate outside the Addis Ababa bounding box     |
| `validation.tooLong`              | Longer than `params.max` characters                 |
| `validation.invalidDate`          | Not a real `YYYY-MM-DD` date                        |
| `validation.futureDate`           | A date after today (Addis Ababa time)               |
| `validation.ethiopicRequired`     | Amharic name without Ethiopic script                |
| `validation.destinationsRequired` | A terminal needs at least one served destination    |
| `validation.duplicate`            | The same destination listed twice                   |
| `validation.notFound`             | The hub or destination id does not exist            |
| `validation.alreadyExists`        | The English name is already used (case-insensitive) |
| `validation.photoType`            | The upload is not a JPEG or PNG image               |
| `validation.photoTooLarge`        | The upload is larger than 5 MB                      |

---

## Public endpoints (no sign-in)

Public endpoints **refuse any location parameter** in the query string (`lat`, `lng`, `lon`, `long`,
`latitude`, `longitude`, `position`, `coords`, `coordinates`, `location`, `near`, `geo`, in any letter
case) with `400`. The passenger's position never leaves the browser
(NFR-10.2).

### `GET /api/v1/health`

`200 {"status":"ok"}`.

### `GET /api/v1/directory`

Owner: T-2.4. Everything the passenger site needs, in one cached response
(`Cache-Control: public, max-age=300`). The budget is **100 KB gzip-compressed** (what travels over
mobile data; the server compresses responses). The server logs a warning when the compressed size is
above it. The server keeps the response in memory for 5 minutes, and any admin change clears it, so
an approved change shows on the next map load (NFR-5.5).

```json
{
  "generatedAt": "2026-12-01T08:00:00Z",
  "settings": { "nearbyRadiusM": 2000, "widenedRadiusM": 5000, "freshnessDays": 90 },
  "hubs": [{ "id": 1, "nameEn": "Piassa", "nameAm": "ፒያሳ" }],
  "terminals": [
    {
      "id": 12,
      "nameEn": "Piassa – Giorgis",
      "nameAm": "ፒያሳ – ጊዮርጊስ",
      "hubId": 1,
      "lat": 9.035012,
      "lng": 38.751234,
      "status": "Active",
      "closedDate": null,
      "freshness": "Verified",
      "lastVerifiedDate": "2026-11-12",
      "destinationIds": [4, 7]
    }
  ],
  "destinations": [{ "id": 4, "nameEn": "Megenagna", "nameAm": "መገናኛ" }],
  "places": [
    {
      "id": 3,
      "nameEn": "Piassa",
      "nameAm": "ፒያሳ",
      "type": "Neighbourhood",
      "lat": 9.0333,
      "lng": 38.75
    }
  ]
}
```

- `terminals` contains **Active and Closed** terminals only, never Draft (Closed stays searchable, FR10).
- `freshness` is `MayBeOutdated` when `lastVerifiedDate` is more than `settings.freshnessDays` old.

### `GET /api/v1/terminals/:id`

Owner: T-3.2. Data for the detail card (FR9). `404` for unknown ids **and for Draft terminals**.

```json
{
  "id": 12,
  "nameEn": "Piassa – Giorgis",
  "nameAm": "ፒያሳ – ጊዮርጊስ",
  "hub": { "id": 1, "nameEn": "Piassa", "nameAm": "ፒያሳ" },
  "lat": 9.035012,
  "lng": 38.751234,
  "locationDescriptionEn": "behind St. George's Church, north gate",
  "locationDescriptionAm": "ከቅዱስ ጊዮርጊስ ቤተ ክርስቲያን ጀርባ፣ በሰሜን በር",
  "status": "Active",
  "closedDate": null,
  "freshness": "Verified",
  "lastVerifiedDate": "2026-11-12",
  "verificationSource": "FieldVisit",
  "verificationReference": null,
  "servedDestinations": [
    {
      "destinationId": 4,
      "nameEn": "Megenagna",
      "nameAm": "መገናኛ",
      "boardingNoteEn": "north side, second bay",
      "boardingNoteAm": "በሰሜን በኩል፣ ሁለተኛው መቆሚያ"
    }
  ],
  "photos": [
    { "url": "/api/v1/photos/31", "takenDate": "2026-11-12" },
    { "url": "/api/v1/photos/18", "takenDate": "2026-09-03" }
  ]
}
```

The example values are illustrative only. `photos` lists every site photo, newest first; it is `[]`
when the terminal has none.

### `GET /api/v1/photos/:photoId`

Owner: T-3.2. The resized JPEG (at most 1600 px on the longest side, no EXIF/GPS metadata), with
`Cache-Control: public, max-age=31536000, immutable` (a photo never changes; a new photo has a new id).
Photos of Draft terminals are `404` here; administrators see them through the admin route below.

---

## Admin endpoints (signed-in administrator)

Every route below, except `POST /admin/session`, returns `401` without a valid session cookie. The
server checks this on every request (NFR-10.5).

### Admin session (T-1.4)

| Method   | Path                    | Body                  | Success                                       |
| -------- | ----------------------- | --------------------- | --------------------------------------------- |
| `POST`   | `/api/v1/admin/session` | `{ email, password }` | `200 { admin: { id, name, email } }` + cookie |
| `GET`    | `/api/v1/admin/session` | none                  | `200 { admin }` or `401`                      |
| `DELETE` | `/api/v1/admin/session` | none                  | `204`                                         |

A wrong email, a wrong password and a locked account all return the **same** `401 INVALID_CREDENTIALS`
(NFR-10.4). Five failed attempts within 15 minutes lock the account for 30 minutes. The session cookie
is `tl.sid` (HttpOnly, SameSite=Lax, Secure in production); it expires after 30 minutes without
activity (NFR-10.5). Sign-in issues a new session id.

### Admin terminals

Owner: T-1.2.

| Method | Path                          | Body           | Success                         |
| ------ | ----------------------------- | -------------- | ------------------------------- |
| `GET`  | `/api/v1/admin/terminals`     | none           | `200 [terminal]` (all statuses) |
| `POST` | `/api/v1/admin/terminals`     | terminal input | `201 terminal`                  |
| `GET`  | `/api/v1/admin/terminals/:id` | none           | `200 terminal`                  |
| `PUT`  | `/api/v1/admin/terminals/:id` | terminal input | `200 terminal`                  |

Terminal input (validated by `validateTerminalInput` in `@terminallink/shared`):

```json
{
  "nameEn": "Piassa – Giorgis",
  "nameAm": "ፒያሳ – ጊዮርጊስ",
  "hubId": 1,
  "lat": 9.035012,
  "lng": 38.751234,
  "locationDescriptionEn": "behind St. George's Church, north gate",
  "locationDescriptionAm": "ከቅዱስ ጊዮርጊስ ቤተ ክርስቲያን ጀርባ፣ በሰሜን በር",
  "status": "Active",
  "closedDate": null,
  "lastVerifiedDate": "2026-11-12",
  "verificationSource": "FieldVisit",
  "servedDestinations": [
    {
      "destinationId": 4,
      "boardingNoteEn": "north side, second bay",
      "boardingNoteAm": "በሰሜን በኩል፣ ሁለተኛው መቆሚያ"
    }
  ]
}
```

There is no `DELETE`: a terminal is closed with `status: "Closed"` and a `closedDate` (NFR-1.8).

Rules beyond the field formats:

- `closedDate` is required when `status` is `Closed`, and stored as `null` otherwise.
- `verificationSource: "OpenDataImport"` always saves as `Draft` (FR27): field verification first.
- `verificationReference` is kept only for `ApprovedReport`.
- `hubId` and every `destinationId` must exist (`validation.notFound`); the English name must be
  unique (`validation.alreadyExists`).

`GET /api/v1/admin/terminals` rows also carry `hubNameEn` and `hubNameAm`. `GET /:id`, `POST` and
`PUT` return the terminal with `servedDestinations` (each with the destination's names).

### Photos

Owner: T-3.2.

| Method   | Path                                          | Body                            | Success                                          |
| -------- | --------------------------------------------- | ------------------------------- | ------------------------------------------------ |
| `POST`   | `/api/v1/admin/terminals/:id/photos`          | multipart: `photo`, `takenDate` | `201 { id, url, takenDate }`                     |
| `GET`    | `/api/v1/admin/terminals/:id/photos`          | none                            | `200 [photo]`, newest first                      |
| `GET`    | `/api/v1/admin/photos/:photoId`               | none                            | the JPEG, `Cache-Control: private, no-store`     |
| `DELETE` | `/api/v1/admin/terminals/:id/photos/:photoId` | none                            | `204`; `404` if the photo is not this terminal's |

- `photo` is a JPEG or PNG of at most 5 MB (`validation.photoType`, `413` + `validation.photoTooLarge`).
  The server checks the real file content, not the file name.
- `takenDate` is `YYYY-MM-DD`, not in the future.
- The server turns the image upright, shrinks it to at most 1600 px, re-encodes it as JPEG and drops
  all metadata (EXIF, GPS) before storing it (FR18, NFR-10.7).
- `photo` rows in the list carry `{ id, url, takenDate, width, height }`; `url` is the admin route, so
  Draft photos can be seen in the editor.
- `DELETE` removes the photo row and its stored file; it disappears from the detail card on the next
  load (the detail response is cached for up to 5 minutes). There is no undo.

### Destinations and hubs

Owner: T-1.2.

| Method | Path                         | Body                 | Success                                                                    |
| ------ | ---------------------------- | -------------------- | -------------------------------------------------------------------------- |
| `GET`  | `/api/v1/admin/destinations` | none                 | `200 [destination]`                                                        |
| `POST` | `/api/v1/admin/destinations` | `{ nameEn, nameAm }` | `201 destination` (`422 validation.alreadyExists` for a used English name) |
| `GET`  | `/api/v1/admin/hubs`         | none                 | `200 [hub]`                                                                |
