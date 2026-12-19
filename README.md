# TerminalLink

[![CI](https://github.com/daynanf/Terminal-link/actions/workflows/ci.yml/badge.svg)](https://github.com/daynanf/Terminal-link/actions/workflows/ci.yml)

**Find verified minibus taxi terminals in Addis Ababa.** It is a bilingual (Amharic and English),
mobile-first web app with no account and no installation.

Group 2 · CoSc3311 Introduction to Software Engineering · Department of Computer Science, AAU ·
Semester I 2026/27. TerminalLink is a student project, **not an official Addis Ababa Transport Bureau
(AATB) service**.

> **Read this whole file before you write code.** It tells you what to build in Sprint 1, where your
> code goes, and the rules every pull request must follow. Our two specification documents are the
> source of truth: the **SRS** (FR1–FR33, NFR, UC01–UC14) and the **Agile Product Specification**
> (US-01–US-16, Sprint 1 backlog). When this README and those documents disagree, the documents win.
> Then fix this README.

---

## Contents

1. [Sprint 1 at a glance](#1-sprint-1-at-a-glance)
2. [Quick start](#2-quick-start)
3. [Tech stack](#3-tech-stack)
4. [Architecture](#4-architecture)
5. [Repository structure](#5-repository-structure)
6. [Who builds what](#6-who-builds-what)
7. [Order of work](#7-order-of-work)
8. [Specification cheat-sheet for Sprint 1](#8-specification-cheat-sheet-for-sprint-1)
9. [Code quality standards](#9-code-quality-standards)
10. [Testing](#10-testing)
11. [Git workflow](#11-git-workflow)
12. [Definition of Done](#12-definition-of-done)
13. [Not in Sprint 1](#13-not-in-sprint-1)
14. [Open decisions](#14-open-decisions)
15. [Command reference](#15-command-reference)
16. [Troubleshooting](#16-troubleshooting)

---

## 1. Sprint 1 at a glance

**Sprint goal** (Agile spec §3.1):

> Enable a passenger to find the pilot taxi terminals near them, by GPS or by searching a destination
> or neighbourhood, and see each terminal's served destinations, photo and last-verified date, using
> terminal records entered by the administrator.

**Duration:** 2 weeks (project weeks 7–8, "Core Map & Locator Build"). The Agile spec planned
30 Nov – 11 Dec 2026. **Capacity:** 7 members × ~10 h/week × 2 weeks ≈ 140 h, of which 116 h are
planned.

| Story | As a…               | I want to…                                                         | SP     | SRS trace            |
| ----- | ------------------- | ------------------------------------------------------------------ | ------ | -------------------- |
| US-01 | Pilot Administrator | record a terminal with GPS, destinations, photo, verification date | 5      | FR26, FR27 · UC11    |
| US-02 | Daily Commuter      | see the terminals near my current location on a map                | 8      | FR1–FR4, FR8 · UC01  |
| US-03 | Daily Commuter      | open a terminal's details                                          | 3      | FR9, FR11 · UC03     |
| US-04 | Daily Commuter      | search by my destination                                           | 5      | FR5–FR7, FR10 · UC02 |
| US-05 | New Resident        | search by neighbourhood or landmark when location is off           | 3      | FR4–FR6 · UC02       |
|       |                     |                                                                    | **24** |                      |

The full acceptance criteria (Given/When/Then) are in the Agile spec, Table 2.1. **Each acceptance
criterion needs at least one test** (NFR-7.3).

### Status

**All the Sprint 1 code is written and tested** on the branch `feat/sprint-1-implementation`: the
database, the admin and public API, the passenger site (locator, map, search, detail card) and the
admin site (sign-in, terminal list, editor). `npm run check` is green: formatting, lint, i18n, about
240 tests and the production build.

What code cannot do, and the team still has to do before the sprint review:

| Task                | Still to do                                                                               |
| ------------------- | ----------------------------------------------------------------------------------------- |
| T-1.6, T-4.3, T-5.1 | Enter the **real field data**: terminals, destinations, places (`database/data/pilot/`)   |
| T-2.6               | **Deploy staging** on Vercel + Render + Neon ([docs/deployment.md](docs/deployment.md))   |
| T-3.4               | Run the **responsive QA** checklist on real phones                                        |
| T-5.5               | Run the **usability check** with at least 5 volunteers                                    |
| T-5.4               | Rehearse the **sprint review demo**                                                       |
| all                 | **Amharic review** of `am.json` and the Amharic guide by a native speaker (§14)           |
| all                 | Code review: read the code of your own tasks, ask questions, and approve the pull request |

Each task's code sits in the files listed in §6, so every member can find, explain and present the
work of their task.

---

## 2. Quick start

### Prerequisites

| Tool       | Version              | Notes                                                                                                                       |
| ---------- | -------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Node.js    | **24 LTS** (≥ 22.12) | `.nvmrc` says 24. On Windows use [nvm-windows](https://github.com/coreybutler/nvm-windows) or the installer from nodejs.org |
| npm        | comes with Node      | Use npm, not yarn or pnpm (one lockfile)                                                                                    |
| Git        | any recent           | Set `git config --global core.autocrlf false`; `.gitattributes` handles line endings                                        |
| PostgreSQL | 17                   | One of: Docker (`docker compose up -d db`), the native installer, or a free cloud dev database                              |
| VS Code    | recommended          | Accept the recommended extensions (ESLint, Prettier, EditorConfig, Vitest)                                                  |

### First run

```bash
git clone https://github.com/daynanf/Terminal-link.git
cd Terminal-link
npm install                      # installs every workspace and the git pre-commit hook

cp .env.example .env             # Windows PowerShell: Copy-Item .env.example .env
# edit .env: DATABASE_URL and a random SESSION_SECRET

docker compose up -d db          # or start your own PostgreSQL and point DATABASE_URL at it
npm run db:migrate               # create the tables
npm run db:seed:dev              # DEV sample data (never on staging)
npm run db:create-admin -- --name "Dev Admin" --email dev@example.com   # for /admin

npm run dev                      # API on :4000 and web on :5173 together
```

Open <http://localhost:5173> for the app and <http://localhost:4000/api/v1/health> for the API.
Before your first PR, run `npm run check`. It runs the same checks as CI.

---

## 3. Tech stack

The SRS fixes the stack (NFR-11.2): free and open-source only, React + Leaflet on the client,
OpenFreeMap tiles, Node.js/Express API, PostgreSQL.

| Layer      | Choice                                                                                                                  | Why                                                                             |
| ---------- | ----------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| Language   | **JavaScript (ES modules)**, JSDoc for types                                                                            | One language end to end; no build step on the server                            |
| Monorepo   | **npm workspaces**: `apps/web`, `apps/api`, `packages/shared`, `database`                                               | Shared rules in one place, one install, one CI                                  |
| Web UI     | **React 19**, **React Router**, **Vite**                                                                                | SRS stack; fast dev server and small builds                                     |
| Map        | **Leaflet** + **react-leaflet**, **OpenFreeMap** vector tiles through **maplibre-gl** + `@maplibre/maplibre-gl-leaflet` | Leaflet cannot draw vector tiles alone; OpenFreeMap needs no API key            |
| i18n       | **i18next** + **react-i18next**, JSON files per language                                                                | FR33, NFR-8.3: a third language means a new file only                           |
| API        | **Express 5**, **helmet**, **compression**, **pino** logging                                                            | SRS stack; secure headers; small JSON on 3G; no PII in logs                     |
| Validation | **zod**, shared by the editor form and the API                                                                          | The same rules on both sides (US-01 AC2)                                        |
| Database   | **PostgreSQL 17**, **pg** (raw parameterised SQL), **node-pg-migrate** (SQL migrations)                                 | Plain SQL is easy to review and matches the course's data modelling             |
| Auth       | **express-session** + **connect-pg-simple**, **bcryptjs**                                                               | Server sessions with 30-min idle expiry (NFR-10.5), hashed passwords (NFR-10.3) |
| Photos     | **multer** (upload) + **sharp** (resize ≤ 1600 px, strip EXIF)                                                          | FR18, NFR-10.7                                                                  |
| Tests      | **Vitest**, **Testing Library**, **supertest**                                                                          | One runner for web, API and shared code                                         |
| Quality    | **ESLint** (flat config), **Prettier**, **husky** + **lint-staged**, GitHub Actions CI                                  | Same style everywhere; problems caught before review                            |

**Adding a dependency:** ask in the team chat first. Install it into the right workspace
(`npm install <pkg> -w @terminallink/web`) and commit the updated `package-lock.json`. It must be free
and open-source, and it must be small: the passenger site has a 500 KB compressed budget (NFR-5.1).

---

## 4. Architecture

```mermaid
flowchart LR
    subgraph Phone["Passenger's phone (browser)"]
        UI["React UI<br/>(boundary classes)"]
        CTRL["LocatorController · SearchController<br/>(control classes)"]
        GEO["Geolocation API"]
        UI --> CTRL
        CTRL -- "position stays here" --> GEO
    end
    subgraph Server["TerminalLink server"]
        API["Express API<br/>/api/v1"]
        DB[("PostgreSQL")]
        API --> DB
    end
    TILES["OpenFreeMap tiles"]
    ADMIN["Admin browser<br/>(TerminalEditorForm)"]

    CTRL -- "GET /directory<br/>(NO position)" --> API
    UI -- "map tiles" --> TILES
    ADMIN -- "session cookie<br/>/admin/*" --> API
```

Three rules shape everything:

1. **The passenger's position never leaves the phone** (NFR-10.2, risk R1). The browser downloads the
   whole public directory once and computes distances, the 2 km → 5 km → 3-nearest rule and search on
   the device. Public endpoints **refuse** location parameters. Nothing stores or logs a position.
2. **Same origin.** The browser always calls `/api/v1/...` on its own origin: the Vite proxy in
   development, a host rewrite rule in staging. This keeps the admin cookie first-party, so we need no
   CORS set-up.
3. **Layers follow the course's analysis classes** (SRS §3.4.2):

| Analysis class | Web (`apps/web`)                                                | API (`apps/api`)                           |
| -------------- | --------------------------------------------------------------- | ------------------------------------------ |
| Boundary       | React components: `MapPage`, `TerminalDetailCard`, `SearchBar`… | `*.routes.js`: HTTP only                   |
| Control        | `locatorController.js`, `searchController.js`, hooks            | `*.controller.js`: rules and validation    |
| Entity         | (data from `services/*Api.js`)                                  | `*.repository.js`: the only place with SQL |

---

## 5. Repository structure

This is the structure at the **end of Sprint 1**. Labels show the task each file belongs to.

```text
Terminal-link/
├── README.md                         ← you are here
├── package.json                      root scripts + npm workspaces
├── package-lock.json                 commit it; never delete it
├── .env.example                      copy to .env (never commit .env)
├── docker-compose.yml                local PostgreSQL 17
├── eslint.config.js · .prettierrc.json · .editorconfig · .gitattributes · .nvmrc
├── .husky/pre-commit                 lint + format staged files on commit
├── .vscode/                          recommended extensions, format on save
├── .github/
│   ├── workflows/ci.yml              format · lint · i18n · migrate · test · build   (T-2.6 adds staging deploy)
│   ├── pull_request_template.md      Definition of Done checklist
│   └── ISSUE_TEMPLATE/               task.md · bug_report.md
├── scripts/check-i18n.js             fails if en.json and am.json keys differ
│
├── packages/shared/                  @terminallink/shared: used by web, api and database
│   ├── src/constants.js              SRS numbers: bbox, radii, 90 days, limits
│   ├── src/enums.js                  TerminalStatus, VerificationSource, …
│   ├── src/geo.js                    haversineMeters (T-2.3) · isInsideAddisAbaba (T-1.2)
│   ├── src/schemas/terminal.schema.js  validateTerminalInput                     (T-1.2)
│   └── test/                         constants · geo (T-2.5, T-1.7) · terminal.schema (T-1.7)
│
├── apps/api/                         @terminallink/api: Express REST API
│   ├── src/
│   │   ├── server.js · app.js · routes.js
│   │   ├── config/env.js             validated environment variables
│   │   ├── db/pool.js                query() + withTransaction()
│   │   ├── lib/                      httpErrors.js · logger.js (PII redaction)
│   │   ├── middleware/
│   │   │   ├── errorHandler.js · notFound.js
│   │   │   ├── requireAdmin.js       session check                               (T-1.4)
│   │   │   └── rejectLocationParams.js  privacy guard                            (T-2.4)
│   │   └── modules/
│   │       ├── health/               GET /health
│   │       ├── auth/                 admin sign-in/out, AuthController            (T-1.4)
│   │       ├── terminals/
│   │       │   ├── terminals.repository.js                                       (T-1.1)
│   │       │   ├── terminalData.controller.js · terminals.admin.routes.js        (T-1.2)
│   │       │   └── terminals.public.routes.js   GET /terminals/:id                (T-3.2)
│   │       ├── directory/            GET /directory: the public dataset           (T-2.4)
│   │       ├── photos/               upload · resize · storage · delivery         (T-3.2)
│   │       ├── destinations/         repository (T-1.1) · admin routes (T-1.2)
│   │       ├── hubs/                 repository (T-1.1) · admin routes (T-1.2)
│   │       └── places/               repository                                  (T-5.1)
│   └── test/
│       ├── integration/              health · admin-terminals (T-1.7) · admin-session (T-1.4)
│       │                             directory (T-2.5) · terminal-detail (T-3.3)
│       ├── unit/                     photos.service (T-3.2)
│       └── helpers/                  test DB, sign-in agent, factories
│
├── apps/web/                         @terminallink/web: React passenger + admin site
│   ├── index.html · vite.config.js   (dev proxy /api → :4000; Vitest config)
│   └── src/
│       ├── main.jsx
│       ├── app/                      App · routes · AppLayout                    (T-2.1)
│       ├── i18n/                     index.js · locales/en.json · locales/am.json (T-2.1, everyone adds keys)
│       ├── styles/global.css         tokens, Ethiopic font, 44 px targets        (T-2.1)
│       ├── lib/apiClient.js          fetch wrapper + ApiError
│       ├── lib/formatters.js         distance + date (Ethiopian calendar in Amharic) (T-3.1)
│       ├── services/                 directoryApi.js (T-2.3) · adminApi.js (T-1.3, T-1.4)
│       ├── components/               StatusLabel (T-3.1)
│       ├── pages/                    AboutPage (T-3.1) · NotFoundPage (T-2.1)
│       └── features/
│           ├── map/                  MapPage · BaseMap · TerminalMarkers · TerminalList (T-2.2)
│           │                         LocationUnavailableBanner                   (T-5.3)
│           ├── locator/              geolocation · radiusRule · locatorController · useNearbyTerminals (T-2.3)
│           │                         *.test.js                                   (T-2.5)
│           ├── terminal-detail/      TerminalDetailCard (T-3.1) · .test.jsx      (T-3.3)
│           ├── search/               normalizeText · searchIndex · searchController (T-4.1, T-5.2)
│           │                         SearchBar · SearchResults (T-4.2) · .test.js (T-4.4)
│           └── admin/
│               ├── auth/             AdminLoginPage · RequireAdmin               (T-1.4)
│               └── terminals/        AdminTerminalListPage · TerminalEditorForm · MapPinPicker (T-1.3)
│
├── database/                         @terminallink/database
│   ├── migrations/                   SQL, run in file-name order:
│   │   ├── …_hub-area.sql · …_terminal.sql · …_destination.sql
│   │   ├── …_served-destination.sql · …_site-photo.sql                           (T-1.1)
│   │   ├── …_place.sql                                                           (T-5.1)
│   │   └── …_admin-account.sql · …_admin-session.sql                             (T-1.4)
│   ├── seeds/dev-seed.sql            "DEV …" sample data, never on staging       (T-1.5)
│   ├── import/import-pilot-data.js   loads data/pilot into the DB                (T-1.5, T-5.1)
│   ├── data/pilot/                   hubs.json · destinations.json · terminals.geojson · places.geojson
│   │                                 real field data only                        (T-1.6, T-4.3, T-5.1)
│   ├── data/open-data/               same four files from OpenStreetMap + AddisMap: Draft terminals
│   │                                 to visit (rebuilt by import/open-data/)    (T-1.5)
│   └── scripts/                      migrate.js · run-sql.js · create-admin.js (T-1.4)
│
└── docs/
    ├── api-reference.md              the API contract (NFR-3.3); keep it in sync
    ├── deployment.md                 staging hosting steps and smoke test        (T-2.6)
    ├── user-guide/                   passenger guide EN + AM, admin guide        (T-5.4)
    └── sprint-1/                     responsive-qa-checklist (T-3.4) · usability-test-protocol (T-5.5)
                                      sprint-review-demo (T-5.4)
```

**Where does new code go?** Put it in the feature folder of the story (web) or the module of the
resource (API). If something is used by two features, move it to `components/` or `lib/`. If both the
web and the API use it, move it to `packages/shared`. Do not create new top-level folders without
agreeing as a team.

---

## 6. Who builds what

From Agile spec Table 3.1. Paths are relative to the repository root.

### Fikiretsion Tasew (17 h)

| Task  | Hours | What                                                                                    | Files                                                                                                  |
| ----- | ----- | --------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| T-2.1 | 5     | React shell, routing, i18n scaffolding                                                  | `apps/web/src/app/`, `i18n/`, `styles/`, `pages/NotFoundPage.jsx`                                      |
| T-2.3 | 8     | LocatorController: permission, 10 s timeout, Haversine, 2→5 km→3 nearest, all on device | `apps/web/src/features/locator/`, `packages/shared/src/geo.js` (haversine), `services/directoryApi.js` |
| T-2.6 | 4     | CI (done) + HTTPS staging deployment on free tier                                       | `.github/workflows/ci.yml`, host config files                                                          |

For T-2.6, CI, the photo storage in the database and the deployment guide are done. What remains:
creating the Neon, Render and Vercel projects ([docs/deployment.md](docs/deployment.md)).

### Beza Berhanu (16 h)

| Task  | Hours | What                                                                                             | Files                                                            |
| ----- | ----- | ------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------- |
| T-1.3 | 8     | TerminalEditorForm: Am/En names, map pin picker, destinations, photo, verification date + source | `apps/web/src/features/admin/terminals/`, `services/adminApi.js` |
| T-2.2 | 6     | MapPage: Leaflet + OpenFreeMap, OSM attribution, markers, list view                              | `apps/web/src/features/map/`                                     |
| T-5.3 | 2     | "Location unavailable" banner + search fallback                                                  | `features/map/LocationUnavailableBanner.jsx`                     |

### Hubeib Endris (18 h)

| Task  | Hours | What                                                                                          | Files                                                                                                                |
| ----- | ----- | --------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| T-1.1 | 6     | Entities + PostgreSQL schema: Terminal, Destination, ServedDestination, SitePhoto (+ HubArea) | `database/migrations/*hub-area…site-photo.sql`, `apps/api/src/modules/{terminals,destinations,hubs}/*.repository.js` |
| T-3.1 | 6     | TerminalDetailCard + StatusLabel + formatters + About page                                    | `features/terminal-detail/`, `components/StatusLabel.jsx`, `lib/formatters.js`, `pages/AboutPage.jsx`                |
| T-5.1 | 3     | Place entity + pilot place list (Am/En, coordinates)                                          | `database/migrations/*_place.sql`, `modules/places/`, `database/data/pilot/places.geojson`                           |
| T-5.5 | 3     | Sprint-review usability check (≥ 5 volunteers, consent)                                       | `docs/sprint-1/usability-test-protocol.md`                                                                           |

### Dagmawi Tesfu (15 h)

| Task  | Hours | What                                                                            | Files                                                                                                              |
| ----- | ----- | ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| T-1.7 | 4     | Tests: terminal validation + the Draft rule                                     | `packages/shared/test/terminal.schema.test.js`, `geo.test.js`, `apps/api/test/integration/admin-terminals.test.js` |
| T-2.5 | 5     | Tests: distance/radius, GPS allowed/denied, **no coordinates leave the device** | `features/locator/*.test.js`, `apps/api/test/integration/directory.test.js`                                        |
| T-4.4 | 3     | Search tests incl. Amharic input, no result, Closed terminal                    | `features/search/searchController.test.js`                                                                         |
| T-5.4 | 3     | User guide (Am/En) + sprint-review demo                                         | `docs/user-guide/`, `docs/sprint-1/sprint-review-demo.md`                                                          |

### Biniam Wale (17 h)

| Task  | Hours | What                                                                 | Files                                                                                                       |
| ----- | ----- | -------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| T-1.5 | 4     | Seed + import script for the pilot GeoJSON; open-data points → Draft | `database/import/import-pilot-data.js`, `database/seeds/dev-seed.sql`                                       |
| T-1.6 | 4     | Enter Phase 2 field records through the editor (pair work)           | `database/data/pilot/terminals.geojson` / admin editor                                                      |
| T-3.3 | 3     | Acceptance tests for the detail card (text, not colour-only labels)  | `features/terminal-detail/TerminalDetailCard.test.jsx`, `apps/api/test/integration/terminal-detail.test.js` |
| T-3.4 | 3     | Responsive QA at 360 px and desktop                                  | `docs/sprint-1/responsive-qa-checklist.md`                                                                  |
| T-4.3 | 3     | Am/En destination names + served-destination links for pilot data    | `database/data/pilot/destinations.json`, `terminals.geojson`                                                |

### Dinu Zeynu (15 h)

| Task  | Hours | What                                                                  | Files                                                                                                                                                                                               |
| ----- | ----- | --------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| T-1.2 | 6     | Admin terminal API: create/update, Addis Ababa bbox, mandatory fields | `packages/shared/src/schemas/terminal.schema.js`, `geo.js` (isInsideAddisAbaba), `apps/api/src/modules/terminals/terminalData.controller.js`, `*.admin.routes.js`, destinations + hubs admin routes |
| T-2.4 | 3     | Public directory endpoint: cached JSON ≤ 100 KB, no location params   | `apps/api/src/modules/directory/`, `middleware/rejectLocationParams.js`                                                                                                                             |
| T-4.2 | 6     | SearchBar + SearchResults ("No terminal found", "Closed since")       | `features/search/SearchBar.jsx`, `SearchResults.jsx`                                                                                                                                                |

### Gebremariam Godad (18 h)

| Task  | Hours | What                                                          | Files                                                                                                                                                                                  |
| ----- | ----- | ------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| T-1.4 | 5     | Admin sign-in (email + hashed password) protecting the editor | `apps/api/src/modules/auth/`, `middleware/requireAdmin.js`, session set-up in `app.js`, `database/migrations/*admin-*.sql`, `database/scripts/create-admin.js`, `features/admin/auth/` |
| T-3.2 | 4     | Terminal-detail endpoint + resized photo delivery             | `modules/terminals/terminals.public.routes.js`, `modules/photos/`                                                                                                                      |
| T-4.1 | 6     | SearchController + bilingual search index                     | `features/search/normalizeText.js`, `searchIndex.js`, `searchController.js`                                                                                                            |
| T-5.2 | 3     | Place selection → terminals within 2 km of the place          | `features/search/searchController.js` (`resolve` for places)                                                                                                                           |

Owners rotate across work areas (flat team, Agile spec §3.2). If you finish early, take a task from
the board, or pair with someone on the critical path (§7).

---

## 7. Order of work

Some tasks block others. **Merge the blocking ones first, even if they are incomplete.** A small PR
with the agreed contract lets the others start.

```text
Days 1–2 (unblock everyone)
  T-1.1  migrations + repositories ─────────┬─► T-1.2 admin API ──► T-1.3 editor ──► T-1.6 data entry
  T-1.2  validateTerminalInput + bbox ──────┤                    └► T-1.5 import ──► T-4.3 / T-5.1 data
  T-1.4  sign-in (every admin route needs it)
  T-1.5  dev-seed.sql (gives everyone data) ┴─► T-2.4 directory ──► T-2.3 locator ──► T-2.2 map ──► T-5.3
  T-2.3  haversineMeters first (search needs it too)                 └► T-4.1 search ──► T-4.2 UI ──► T-5.2
  T-2.1  shell finished                                              T-3.2 detail API ──► T-3.1 card

Week 2: tests (T-1.7, T-2.5, T-3.3, T-4.4) alongside the features they cover,
        T-2.6 staging deploy, T-3.4 QA, T-5.4 docs + demo, T-5.5 usability check.
```

**Work in parallel against the contract.** The API shapes are fixed in
[`docs/api-reference.md`](docs/api-reference.md), so the front-end does not have to wait for the
back-end. Write your controller and its tests against a small fixture object shaped like the contract.
All names in fixtures must start with `DEV`. If you need to change the contract, change the document in
the same PR and tell the people on the other side.

---

## 8. Specification cheat-sheet for Sprint 1

The values below already live in [`packages/shared/src/constants.js`](packages/shared/src/constants.js)
and [`enums.js`](packages/shared/src/enums.js). **Import them. Never retype a number.**

### Terminal data (SRS Table 3.20, FR26, FR27, US-01)

- `nameEn` and `nameAm` are **both required**, each at most 80 characters.
- Coordinates must lie inside Addis Ababa (lat 8.83–9.10, lng 38.65–38.91), with 6 decimals.
- Status is `Draft` | `Active` | `Closed`. A Closed terminal needs a `closedDate`.
- Terminals are **never deleted**: we close them instead (NFR-1.8).
- `lastVerifiedDate` is required and cannot be in the future.
- `verificationSource` is `FieldVisit` | `ApprovedReport` | `OpenDataImport`.
- **An `OpenDataImport` record is always `Draft`** and is never shown to passengers (FR27).
- A terminal needs at least one served destination. Boarding notes are at most 120 characters.
- Passengers only ever see **Active** terminals on the map. **Closed** terminals stay searchable.
  **Draft** terminals never leave the admin site.

### Locator (FR1–FR4, US-02)

1. Explain the purpose ("to show taxi terminals near you") **before** asking for permission.
2. Allow **10 s** for a position. If permission is denied, the position is unavailable, or the time
   runs out, show the banner "Location unavailable – search by destination or place" and the search
   box, centred on the pilot area.
3. Show Active terminals **within 2 km**, sorted by straight-line (Haversine) distance. If there are
   none, widen to **5 km**. If there are still none, show the **3 nearest** with "You are outside the
   pilot area".
4. All of this runs **in the browser**. `GET /directory` carries no position.

### Search (FR5–FR7, FR10, US-04, US-05)

- Search starts at **≥ 2 characters**, in Amharic or English.
- Show **≤ 8** suggestions, grouped in this order: **Destinations, Places, Terminals**.
- A word-prefix match ranks above a "contains" match. Matching ignores case.
- Selecting a **destination** shows every Active terminal that serves it.
- Selecting a **place** shows Active terminals within **2 km of the place**, with distances from the
  place.
- Selecting a **terminal** opens its card.
- No match: show "No terminal found for '<text>'" and the list of pilot hubs.
- A Closed terminal shows "Closed since <date>" and up to **3** nearest Active terminals that serve
  the same destinations.
- Search uses **only our own data**. No external geocoder.

### Detail card (FR9, FR11, US-03)

- The card shows:
  - both names and the hub;
  - the location description;
  - the served destinations, each with its boarding note;
  - the latest photo and its date;
  - the status;
  - the last-verified date and the source;
  - the distance, but only if the position is known.
- If the terminal was last verified more than **90 days** ago, show **"May be outdated"** as text, not
  only as a colour.
- Every map view shows "© OpenStreetMap contributors" and the tile credit.
- Every page links to the About page with "not an official AATB service".

### Exact UI text

The SRS wording is already in [`apps/web/src/i18n/locales/en.json`](apps/web/src/i18n/locales/en.json)
under the keys `locator.*`, `search.*`, `terminal.*` and `disclaimer.*`. Use those keys rather than
writing new sentences. The Amharic file is a **draft**, and a native speaker must review it (§14).

---

## 9. Code quality standards

### General

- **Small, single-purpose functions and files.** Split any function longer than about 40 lines.
- **Name things after the domain and the SRS.** Use `applyRadiusRule`, `TerminalDetailCard` and
  `lastVerifiedDate`, not `doStuff`, `Card2` or `date1`.
- **Write no magic numbers.** Import from `@terminallink/shared`.
- **Make traceability visible.** Mention the requirement in a comment or test name where a rule is
  implemented, for example `// FR3: widen to 5 km`. This is how we prove NFR-7.3 coverage.
- **Comments explain _why_, not _what_.** Give every exported function a one-line JSDoc.
- **Delete what you replace.** Do not leave `TODO`s for finished work or commented-out code.
- **Formatting is automatic.** Prettier and ESLint run on commit (husky) and in CI. Don't fight them.
  Fix the warnings.

### Naming conventions

| Thing                | Convention                     | Example                                                         |
| -------------------- | ------------------------------ | --------------------------------------------------------------- |
| React component file | `PascalCase.jsx`, named export | `TerminalDetailCard.jsx` → `export function TerminalDetailCard` |
| Other JS modules     | `camelCase.js`                 | `radiusRule.js`, `apiClient.js`                                 |
| API module files     | `<resource>.<role>.js`         | `terminals.repository.js`, `auth.routes.js`                     |
| Constants            | `UPPER_SNAKE_CASE`             | `NEARBY_RADIUS_M`                                               |
| DB tables / columns  | `snake_case`, singular tables  | `served_destination.boarding_note_en`                           |
| JSON fields (API)    | `camelCase`                    | `lastVerifiedDate`                                              |
| i18n keys            | `area.camelCase`               | `locator.outsidePilotArea`                                      |
| Branches             | `type/T-x.x-short-name`        | `feat/T-2.3-radius-rule`                                        |

Use **named exports** everywhere. Use no default exports, except where a library requires them.

### Web (React)

- **Components only render.** Logic goes in controllers or hooks (`locatorController.js`,
  `searchController.js`, `use*.js`). Network calls go in `services/*Api.js`. Never call `fetch`
  directly in a component.
- **Use function components and hooks only.** Keep state as local as possible. Pass data through
  props. We do not use a global state library in Sprint 1.
- **Put no text in JSX.** Use `t('key')` and add the key to **both** `en.json` and `am.json`. CI fails
  otherwise.
- **Accessibility is required:**
  - use semantic HTML (`button`, `nav`, `ul`, `h1`–`h3`);
  - every input has a `<label>`;
  - images have `alt` text;
  - interactive elements are at least 44 × 44 px;
  - status is shown in text as well as colour;
  - contrast is at least 4.5 : 1;
  - everything can be done with the keyboard.
- **Design mobile-first** at 360 px. Use the CSS variables in `styles/global.css`, and no inline
  colours.
- **Watch performance.** After `npm run build`, check the gzip sizes Vite prints: the passenger
  bundle must stay under 500 KB. Do not import admin code into passenger pages.

### API (Express)

- **Routes → controller → repository**:
  - Routes only read `req` and write `res`.
  - Controllers hold the rules and call `validate*` from `@terminallink/shared`.
  - Repositories are the **only** place with SQL.
- **Use parameterised SQL only**: `query('… WHERE id = $1', [id])`. Never build SQL with string
  concatenation or template literals that contain input.
- **Use transactions** (`withTransaction`) when one action writes more than one table (NFR-6.5).
- **Handle errors one way.** Throw the helpers in `lib/httpErrors.js` (`validationFailed(fields)`,
  `notFound()`, …). `errorHandler` produces the standard JSON body. Express 5 forwards async errors on
  its own, so you need no try/catch only to call `next`.
- **Validate on the server** even when the form already validated. Never trust the client.
- **Read config from `config/env.js`**, never from `process.env`.
- **Keep the API documented.** Update [`docs/api-reference.md`](docs/api-reference.md) in the same PR
  as any endpoint change.

### Database

- **Change the schema only with migrations.** Create one with `npm run db:new-migration -- <name>`.
  Write both "Up" and "Down".
- **A migration that has run on staging is frozen.** Fix it with a new migration. The Sprint 1 stub
  migrations may be filled in until the first staging deploy.
- **Enforce rules in the database too:** `NOT NULL`, `CHECK` (enums, bbox, lengths), foreign keys,
  `UNIQUE`. Use the exact enum strings from `enums.js`.
- **Real data comes only from field visits** (team commitment, Agile spec §6.4). Never invent or
  estimate a coordinate, destination or date. Sample data must be named `DEV …` and lives only in
  `seeds/dev-seed.sql`. Open data (OpenStreetMap, AddisMap) lives only in `data/open-data/` and is
  always imported as `OpenDataImport` / Draft: a field visit turns it Active.

### Privacy and security

These come from the ethics chapter, Tables 6.1 and 6.2.

- **R1:** passenger coordinates never go into a request, `localStorage`, a log or analytics. We use
  **no analytics SDKs**.
- **NFR-6.7:** never log passwords, PINs, phone numbers, cookies, request bodies or locations. Use
  `logger`, not `console.log`, in the API.
- **NFR-10.3:** store passwords only as bcrypt hashes. Never return `password_hash`. A wrong email and
  a wrong password give the same message (NFR-10.4).
- **NFR-10.8, R5:** photos must not show faces or number plates. Crop them **before** upload. Raw
  field photos never go into Git (they are git-ignored under `database/data/**/photos/`).
- **No secrets in code.** `.env` is git-ignored. If a secret is ever committed, tell the team at once
  so it can be rotated.
- **R7:** show the "not an official AATB service" notice, as FR11 requires.

---

## 10. Testing

```bash
npm test                                  # every workspace
npm test -w @terminallink/web             # one workspace
npm run test:watch -w @terminallink/web   # re-run on save
npx vitest run src/features/search -w @terminallink/web   # one folder
```

- **Where tests go:**
  - web: next to the code, as `Something.test.jsx`;
  - API: `apps/api/test/{unit,integration}`;
  - shared code: `packages/shared/test`.
- **Every acceptance criterion has a test.** The test names quote the story or requirement
  (`US-01 AC2`, `FR10`). Add a test for every bug you fix and every edge case you find.
- **Name tests by behaviour:** `it('widens to 5 km when nothing is within 2 km')`.
- **Pure logic needs unit tests:** `radiusRule`, `haversineMeters`, `normalizeText`,
  `searchController`, `validateTerminalInput`.
- **Components get Testing Library tests.** Query by role and text, as a user would: `getByRole`,
  `getByText`. Do not test implementation details.
- **API tests use supertest** against a real database built from the migrations:
  - with `DATABASE_URL` set (CI), they use that PostgreSQL. **The tests drop and recreate its
    `public` schema**, so point it at a test database such as `terminallink_test`, never at your
    development data;
  - without `DATABASE_URL`, they use PGlite (PostgreSQL compiled to WebAssembly) in memory, so
    `npm test` works without installing PostgreSQL.
- **The privacy test (T-2.5) is mandatory.** Spy on `fetch` during `locateNearby` and assert that no
  URL, header or body contains the coordinates. Also check DevTools → Network by hand before the
  sprint review.

---

## 11. Git workflow

1. **`main` is always green and deployable.** Nobody pushes to `main` directly.
2. **One branch per task**, created from an up-to-date `main`:
   ```bash
   git switch main && git pull
   git switch -c feat/T-2.3-radius-rule
   ```
   Branch types are `feat`, `fix`, `test`, `docs`, `chore` and `refactor`.
3. **Commit messages** use [Conventional Commits](https://www.conventionalcommits.org/) with the task
   ID:
   ```text
   feat(locator): widen search radius to 5 km when nothing is within 2 km (T-2.3)
   test(search): cover Amharic prefix matching (T-4.4)
   fix(api): return 404 for Draft terminals (T-3.2)
   ```
4. **Keep PRs small.** Aim for one task per PR and about 400 changed lines or fewer. Open a **draft
   PR** early if you want feedback.
5. **Before opening the PR:**
   - run `git pull origin main` (merge or rebase) and fix any conflicts;
   - run `npm run check`;
   - fill in the PR template, including the screenshots and the DoD boxes.
6. **Review.** At least **one other member** must approve (NFR-7.4). The reviewer runs the branch
   locally for UI changes and checks the DoD and the ethics boxes. Review within one working day.
   Comment on the code, never on the person.
7. **Merge** with **Squash and merge** once CI is green and the PR is approved, then delete the
   branch. Move the task card on the board.

**Repository settings for the repo owner.** These are one-time and need GitHub admin rights.

- Add all 7 members as collaborators.
- Under _Settings → Branches_, add a rule for `main`:
  - require a pull request with 1 approval;
  - require the `CI / Lint, test and build` status check;
  - block force pushes.
- Enable "Automatically delete head branches".
- Optionally add a `.github/CODEOWNERS` file once everyone's GitHub username is known.

---

## 12. Definition of Done

A task is **done** only when all of the following are true (Agile spec §3.1):

- [ ] The code is peer-reviewed and merged into `main` on GitHub.
- [ ] All acceptance criteria pass automated unit or integration tests.
- [ ] Every new piece of interface text exists in **Amharic and English**.
- [ ] The layout has been checked at **360 px** (Android Chrome) and on a desktop browser.
- [ ] The browser network log shows that **the passenger's location is never sent** to the server.
- [ ] "© OpenStreetMap contributors" is visible on **every** map view.
- [ ] The user guide is updated (`docs/user-guide/`).
- [ ] The increment is **deployed to staging** and shown in the sprint review.

---

## 13. Not in Sprint 1

These stories belong to later sprints. **Do not build them now**, even if they are "quick":

- the visible language toggle (US-06);
- "Take Me There" (US-07);
- the "Report a change" form, PINs and attendants (US-08, US-09, US-10, US-12, US-13);
- the review queue (US-11), the daily job (US-14), the audit log (US-15) and the GeoJSON export
  (US-16).

The following are out of scope for the whole project (Agile spec §1.4.2):

- in-app turn-by-turn navigation;
- passenger accounts;
- native apps;
- any area outside the 5 pilot hubs.

Leave a `TODO(US-xx)` comment where a later story will plug in.

---

## 14. Open decisions

Decide these in the first stand-up and record the outcome here.

| #   | Decision                                                                                                                                                                                                                               | Owner             |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------- |
| 1   | **Staging host.** _Decided:_ Vercel (website) + Render free web service (API) + Neon free plan (database), all free. Steps: [docs/deployment.md](docs/deployment.md).                                                                  | T-2.6 Fikiretsion |
| 2   | **Photo storage on staging.** _Decided:_ photos are stored in PostgreSQL (`PHOTO_STORAGE=database`), because free server disks are wiped on restart.                                                                                   | T-2.6 + T-3.2     |
| 3   | **Amharic review.** `am.json` is a draft. A native speaker should check every string.                                                                                                                                                  | T-2.1 + all       |
| 4   | **Ethiopian-calendar dates in Amharic** (NFR-2.4). _Done in Sprint 1:_ Amharic shows e.g. "ኅዳር 3፣ 2019 ዓ.ም."; the team should confirm the format.                                                                                      | T-3.1             |
| 5   | **Sign-in lockout** (NFR-10.4). _Done in Sprint 1:_ 5 failures in 15 minutes lock the account for 30 minutes.                                                                                                                          | T-1.4             |
| 6   | **Bundle budget.** _Measured:_ the first view loads about 160 KB gzip; the map engine (about 300 KB gzip) is a lazy chunk loaded after the page works.                                                                                 | T-2.2             |
| 7   | **Site photo optional.** _Decided 2026-12-20:_ a terminal can be Active without a photo, so verified terminals go live before photos are taken. This relaxes US-01 (photo listed in the record); the detail card shows "No photo yet". | T-1.3 + all       |

---

## 15. Command reference

| Command                                           | What it does                                           |
| ------------------------------------------------- | ------------------------------------------------------ |
| `npm run dev`                                     | API (:4000, auto-restart) + web (:5173, hot reload)    |
| `npm run dev:api` / `npm run dev:web`             | Only one of them                                       |
| `npm run check`                                   | Everything CI checks: format, lint, i18n, tests, build |
| `npm test`                                        | All tests                                              |
| `npm run lint` / `npm run lint:fix`               | ESLint                                                 |
| `npm run format`                                  | Prettier, rewriting files                              |
| `npm run i18n:check`                              | Compare `en.json` and `am.json` keys                   |
| `npm run build`                                   | Production build of the web app (`apps/web/dist`)      |
| `npm run db:migrate`                              | Apply pending migrations                               |
| `npm run db:rollback`                             | Undo the last migration (development only)             |
| `npm run db:new-migration -- <name>`              | Create a new SQL migration file                        |
| `npm run db:seed:dev`                             | Load `DEV …` sample data (refuses in production)       |
| `npm run db:import -- --dry-run`                  | Validate / import `database/data/pilot`                |
| `npm run db:import -- --dir data/open-data`       | Import the open-data Draft terminals (see its README)  |
| `npm run db:build-open-data -- --refresh`         | Rebuild `database/data/open-data` from the sources     |
| `npm run db:create-admin -- --name "…" --email …` | Create an administrator (asks for the password)        |

---

## 16. Troubleshooting

- **`DATABASE_URL is not set`:** copy `.env.example` to `.env` in the repository root and fill it in.
- **Port 5432 is busy:** another PostgreSQL is already running. Use it, or change the port in
  `docker-compose.yml` and in `DATABASE_URL`.
- **`/admin` sends you back to sign-in:** create an administrator with `npm run db:create-admin`. After
  5 wrong passwords the account is blocked for 30 minutes.
- **API tests wiped my data:** `DATABASE_URL` pointed at your development database while testing. Use a
  separate test database, or unset `DATABASE_URL` to test with PGlite.
- **The pre-commit hook does not run:** run `npm install` again. It installs husky through `prepare`.
- **Every line shows as changed on Windows:** set `git config core.autocrlf false`, then run
  `git rm --cached -r . && git reset --hard`. This discards uncommitted work, so commit or stash first.
- **Amharic shows as boxes:** the Ethiopic font did not load; check that `@fontsource/noto-sans-ethiopic`
  is installed (`npm install`).
- **"Map unavailable":** the browser has no WebGL or cannot reach `tiles.openfreemap.org`. The list and
  search still work.

---

_Sources: Group 2, TerminalLink SRS v1.0 and Agile Product Specification (25 Nov 2026). Map data ©
OpenStreetMap contributors (ODbL). Tiles by OpenFreeMap._
