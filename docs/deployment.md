# Deploying TerminalLink (staging)

Owner: T-2.6. This guide covers what the code expects from a host. The team chooses the actual host
(README §14, decision 1). Every service named here has a free tier at the time of writing; check the
current limits before you rely on them.

## What runs where

```text
Browser ──► Static web host (apps/web/dist)
              ├── /            the React app (index.html for every unknown path)
              └── /api/*  ──►  rewrite (proxy) to the API host, same path
                               API (Node 24, apps/api) ──► PostgreSQL 17
                                    └── photo files (persistent disk)
```

- **Same origin.** The browser only ever calls `/api/v1/...` on the web host. The static host forwards
  those requests to the API. The admin cookie is then first-party, and no CORS set-up is needed.
- **HTTPS everywhere.** In production the session cookie is `Secure`, so sign-in only works over
  HTTPS. The API trusts one proxy hop (`app.set('trust proxy', 1)`), which is what static-host
  rewrites and platform load balancers add.

## 1. Database

1. Create a PostgreSQL 17 database (a free cloud tier such as Neon is enough for the pilot).
2. Note its connection string, with SSL if the provider needs it
   (`postgres://user:password@host/db?sslmode=require`).
3. From your machine, with `DATABASE_URL` set to that string:

   ```bash
   npm ci
   npm run db:migrate                                   # creates every table, incl. "session"
   npm run db:create-admin -- --name "…" --email …      # asks for the password (min. 10 chars)
   npm run db:import -- --dry-run                       # check database/data/pilot
   npm run db:import                                    # load the field data
   ```

   **Never** run `db:seed:dev` against staging: it loads `DEV …` sample data (it refuses when
   `NODE_ENV=production`).

## 2. API

Any Node 24 host works (for example Render, Railway or Fly.io).

| Setting       | Value                                                |
| ------------- | ---------------------------------------------------- |
| Root          | repository root (npm workspaces need the whole repo) |
| Build command | `npm ci`                                             |
| Start command | `npm run start -w @terminallink/api`                 |
| Health check  | `GET /api/v1/health` → `200 {"status":"ok"}`         |

Environment variables (see `.env.example`; the API refuses to start in production without the first
three):

| Variable            | Value                                                                  |
| ------------------- | ---------------------------------------------------------------------- |
| `NODE_ENV`          | `production`                                                           |
| `DATABASE_URL`      | the connection string from step 1                                      |
| `SESSION_SECRET`    | a new random value, at least 32 bytes; never reuse the development one |
| `PHOTO_STORAGE_DIR` | an absolute path on a **persistent disk**, e.g. `/var/data/photos`     |
| `PORT`              | usually set by the host                                                |
| `LOG_LEVEL`         | `info`                                                                 |
| optional            | `NEARBY_RADIUS_M`, `WIDENED_RADIUS_M`, `FRESHNESS_DAYS` (NFR-8.1)      |

Admin sessions are stored in the `session` table, so a restart does not sign administrators out.

### Photos need a persistent disk

Sprint 1 ships one storage driver: files on the API server's disk
(`apps/api/src/modules/photos/storage/localDiskStorage.js`). **Most free API tiers wipe the disk on
every deploy or restart**, which would lose every site photo. Choose one:

1. A host plan with a persistent disk mounted at `PHOTO_STORAGE_DIR` (simplest; the API logs a warning
   at start-up as a reminder).
2. A new driver for object storage (S3-compatible, e.g. Cloudflare R2's free tier). It only has to
   implement `save(key, data)`, `read(key)` and `remove(key)`, and be selected in
   `modules/photos/storage/index.js`. No other code changes.

Keep a copy of the cropped field photos with the field records, so they can be uploaded again.

## 3. Web

| Setting           | Value                     |
| ----------------- | ------------------------- |
| Build command     | `npm ci && npm run build` |
| Publish directory | `apps/web/dist`           |

Two rules are needed on the static host:

1. **Proxy** `/api/*` to the API host, keeping the path, with status 200 (a rewrite, not a redirect).
2. **SPA fallback:** every other path serves `index.html`, so `/about` and `/admin/...` work when
   opened directly.

For example, on Netlify, a file `apps/web/public/_redirects` (copied into `dist` by the build):

```text
/api/*  https://YOUR-API-HOST/api/:splat  200
/*      /index.html                       200
```

Do not commit a real host name until decision 1 is made; the order of the two lines matters.

## 4. Smoke test after each deploy

- [ ] `https://<web>/api/v1/health` answers `{"status":"ok"}` (the proxy works).
- [ ] The map opens, shows "© OpenStreetMap contributors | OpenFreeMap", and lists nearby terminals.
- [ ] DevTools → Network: the only data request is `GET /api/v1/directory`, with **no coordinates**
      (DoD, NFR-10.2). Map tiles go to `tiles.openfreemap.org`.
- [ ] `https://<web>/api/v1/directory?lat=9&lng=38.7` answers `400`.
- [ ] With location blocked, the "Location unavailable" banner appears and search works.
- [ ] Admin: sign in at `/admin/login`, edit a terminal, upload a photo, sign out. The cookie `tl.sid`
      is `Secure` and `HttpOnly`.
- [ ] Restart the API, then open a terminal with a photo: the photo is still there.
- [ ] First load on a throttled "Fast 3G" profile stays within NFR-5.1. The first view downloads about
      160 KB gzip of code; the map engine (about 300 KB gzip) follows. A sleeping free API instance can
      add a slow first request, so warm it up before a demo.
