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
    "fields": [{ "field": "nameAm", "messageKey": "validation.required" }]
  }
}
```

| Status | `code`              | When                                                             |
| ------ | ------------------- | ---------------------------------------------------------------- |
| 400    | `BAD_REQUEST`       | Malformed request, e.g. location parameters on public routes     |
| 401    | `UNAUTHORIZED`      | Admin route without a signed-in administrator                    |
| 404    | `NOT_FOUND`         | Unknown route or record (Draft terminals are 404 for the public) |
| 413    | `PAYLOAD_TOO_LARGE` | Body above 100 KB or photo above 5 MB                            |
| 422    | `VALIDATION_FAILED` | Field errors; `fields[].messageKey` is an i18n key               |
| 501    | `NOT_IMPLEMENTED`   | Scaffold stub: the task has not been merged yet                  |
| 500    | `INTERNAL_ERROR`    | Anything else (details only in the server log)                   |

---

## Public endpoints (no sign-in)

Public endpoints **refuse any location parameter** (`lat`, `lng`, `lon`, `latitude`, `longitude`,
`position`, `coords`, `location`, `near`) with `400`. The passenger's position never leaves the browser
(NFR-10.2).

### `GET /api/v1/health`

`200 {"status":"ok"}`. Done.

### `GET /api/v1/directory`

Owner: T-2.4. Everything the passenger site needs, in one cached response (at most 100 KB,
`Cache-Control: public, max-age=300`).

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
  "latestPhoto": { "url": "/api/v1/photos/31", "takenDate": "2026-11-12" }
}
```

The example values are illustrative only. `latestPhoto` is `null` when the terminal has no photo.

### `GET /api/v1/photos/:photoId`

Owner: T-3.2. The resized JPEG (at most 1600 px, no metadata), with a long `Cache-Control`.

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

A wrong email and a wrong password return the **same** `401` message (NFR-10.4).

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

### Photos

Owner: T-3.2. `POST /api/v1/admin/terminals/:id/photos` takes `multipart/form-data` with the fields
`photo` (JPEG or PNG, at most 5 MB) and `takenDate` (`YYYY-MM-DD`). It returns
`201 { id, url, takenDate }`.

### Destinations and hubs

Owner: T-1.2.

| Method | Path                         | Body                 | Success             |
| ------ | ---------------------------- | -------------------- | ------------------- |
| `GET`  | `/api/v1/admin/destinations` | none                 | `200 [destination]` |
| `POST` | `/api/v1/admin/destinations` | `{ nameEn, nameAm }` | `201 destination`   |
| `GET`  | `/api/v1/admin/hubs`         | none                 | `200 [hub]`         |
