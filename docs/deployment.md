# Deploying TerminalLink for free (staging)

Owner: T-2.6. Three free services, no payment card:

| Part                      | Service                       | Region                         |
| ------------------------- | ----------------------------- | ------------------------------ |
| Website (`apps/web/dist`) | **Vercel** (Hobby plan)       | global CDN                     |
| API (`apps/api`)          | **Render** (free web service) | Frankfurt (EU Central)         |
| Database **and photos**   | **Neon** (free plan)          | AWS Europe Central (Frankfurt) |

```text
Browser ──► Vercel ── /            the React app
                  └── /api/*  ──►  Render (Express API) ──► Neon (PostgreSQL: data + photos)
```

- **Same origin.** The browser only calls `/api/v1/...` on the Vercel address. Vercel forwards those
  requests to Render (`vercel.json`), so the admin cookie is first-party and no CORS is needed.
- **Photos live in the database** (`PHOTO_STORAGE=database`, table `photo_file`), because Render's free
  disk is wiped on every restart.
- **Free-tier behaviour:** Render puts the API to sleep after 15 minutes without requests; the next
  request takes about a minute while it wakes. Neon pauses after 5 minutes idle and resumes in about a
  second. Vercel waits up to 120 s for the API, so the first visit is slow but works. Open the site a
  few minutes before a demo or a usability test.

Keep the three dashboards' logins in the team's shared password manager, not in chat.

## 1. Neon (database)

1. Sign up at <https://neon.com> (GitHub login is fine).
2. **Create project**: name `terminallink`, Postgres version 17 or newer, region **AWS Europe Central 1
   (Frankfurt)**.
3. On the project dashboard, click **Connect**. Choose the branch `production`, the database `neondb`,
   and **turn connection pooling OFF** (the migration tool needs a direct connection). Copy the
   connection string. It looks like
   `postgresql://neondb_owner:…@ep-….eu-central-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require`.
   Treat it like a password.
4. From your laptop, in the repository folder, create the tables and the first administrator
   (PowerShell). A variable set in the shell wins over your `.env`, so your local database is not
   touched:

   ```powershell
   $env:DATABASE_URL = "postgresql://…neon.tech/neondb?sslmode=require&channel_binding=require"
   npm run db:migrate
   npm run db:create-admin -- --name "Your Name" --email you@example.com
   Remove-Item Env:DATABASE_URL
   ```

   `db:migrate` lists each migration it runs and must finish without an error.

5. **Never** run `npm run db:seed:dev` against Neon: staging holds real field data only. Enter terminals
   through the admin editor (T-1.6), or import the pilot files once they exist:
   `npm run db:import -- --dry-run`, then `npm run db:import` (with `$env:DATABASE_URL` set as above).
   To give the field team its worklist, also import the open-data drafts (passengers never see a
   Draft): `npm run db:import -- --dir data/open-data`. See `database/data/open-data/README.md`.

## 2. Render (API)

1. Sign up at <https://render.com> with the GitHub account that can see `daynanf/Terminal-link`.
2. **New → Web Service**, connect the repository `daynanf/Terminal-link`.
3. Settings:

   | Field          | Value                                |
   | -------------- | ------------------------------------ |
   | Name           | `terminallink-api`                   |
   | Region         | Frankfurt (EU Central)               |
   | Branch         | `main`                               |
   | Root Directory | _(leave empty)_                      |
   | Runtime        | Node                                 |
   | Build Command  | `npm ci`                             |
   | Start Command  | `npm run start -w @terminallink/api` |
   | Instance Type  | **Free**                             |

4. **Environment variables** (Advanced → Add Environment Variable):

   | Key              | Value                                                                                              |
   | ---------------- | -------------------------------------------------------------------------------------------------- |
   | `NODE_ENV`       | `production`                                                                                       |
   | `NODE_VERSION`   | `24`                                                                                               |
   | `DATABASE_URL`   | the Neon connection string from step 1.3                                                           |
   | `SESSION_SECRET` | a new random value: run `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
   | `PHOTO_STORAGE`  | `database`                                                                                         |
   | `LOG_LEVEL`      | `info`                                                                                             |

   Never reuse the `SESSION_SECRET` from your `.env`.

5. **Health Check Path** (Advanced): `/api/v1/health`.
6. **Create Web Service** and wait for "Live" (the first build takes a few minutes).
7. Note the address Render shows, e.g. `https://terminallink-api.onrender.com`, and open
   `https://terminallink-api.onrender.com/api/v1/health`: it must answer `{"status":"ok"}`.

If the name `terminallink-api` was taken, Render adds a suffix to the address. Then edit the
`destination` in [`vercel.json`](../vercel.json) to the real address, commit and push (through a PR).

## 3. Vercel (website)

1. Sign up at <https://vercel.com> with GitHub (Hobby plan, non-commercial: fits a university project).
2. **Add New → Project**, import `daynanf/Terminal-link`.
3. Settings:

   | Field            | Value                                                   |
   | ---------------- | ------------------------------------------------------- |
   | Framework Preset | Other (the build settings come from `vercel.json`)      |
   | Root Directory   | `./` (the repository root: npm needs every workspace)   |
   | Node.js Version  | 24.x (Project Settings → Build and Deployment), or 22.x |

   No environment variables are needed: the website has no secrets.

4. **Deploy**. Vercel gives an address such as `https://terminal-link.vercel.app`. That is the
   staging URL for the team, the sprint review and the usability check.
5. Every pull request gets its own **preview URL** (posted on the PR). Previews use the same staging
   API and database, so test with care: changes made in a preview's admin site are real.

## 4. Smoke test after each deploy

Run it on the Vercel address:

- [ ] `https://<vercel-site>/api/v1/health` answers `{"status":"ok"}` (the forwarding works).
- [ ] The map opens with "© OpenStreetMap contributors | OpenFreeMap".
- [ ] `https://<vercel-site>/about` and `/admin/login` open directly (no 404).
- [ ] DevTools → Network: the only data request is `GET /api/v1/directory`, with **no coordinates**
      (DoD, NFR-10.2). Map tiles go to `tiles.openfreemap.org`.
- [ ] `https://<vercel-site>/api/v1/directory?lat=9&lng=38.7` answers `400`.
- [ ] With location blocked, the "Location unavailable" banner appears and search works.
- [ ] Admin: sign in, create or edit a terminal, upload a photo, sign out. In DevTools → Application →
      Cookies, `tl.sid` is `Secure` and `HttpOnly`.
- [ ] Render dashboard → **Manual Deploy → Restart service**, then open that terminal's card: the photo
      is still there (it is in Neon, not on Render's disk).

## Day-to-day

- **Deploying:** merging into `main` redeploys both Render and Vercel automatically.
- **Schema changes:** a PR with a new migration must be followed by `npm run db:migrate` against Neon
  (step 1.4), **before** the new API code needs it. Migrations that already ran on Neon are frozen.
- **Logs:** Render dashboard → Logs (no personal data or positions are logged, NFR-6.7).
- **Backups:** Neon keeps a short restore window on the free plan; before risky changes, create a
  branch in Neon (a copy of the database) first.
- **Limits to watch:** Neon free storage is 1 GB per project (data and photos together; a resized photo
  is a few hundred KB) and about 5 GB of data transfer per month. Browsers cache photos for a year, so
  repeat views are free.
- **Moving off the free tier later:** photos can go to object storage by adding one driver in
  `apps/api/src/modules/photos/storage/` and setting `PHOTO_STORAGE`; nothing else changes.
