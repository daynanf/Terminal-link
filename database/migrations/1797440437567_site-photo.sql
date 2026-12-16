-- Owner: T-1.1 (Hubeib Endris)
-- Write the SQL under "Up Migration" and the exact reverse under "Down Migration" (DROP TABLE ...).
-- Rule: once this migration has run on the shared staging database, NEVER edit it: add a new migration
-- with `npm run db:new-migration -- <name>`.
--
-- Table site_photo: recognition photos of a terminal (SRS Table 3.19, composition with terminal).
--   id            integer generated always as identity primary key
--   terminal_id   integer not null references terminal(id) on delete cascade
--   storage_key   text not null unique   (file name in photo storage, never a full URL)
--   taken_date    date not null
--   created_at    timestamptz not null default now()
-- Index: (terminal_id, taken_date desc) - the card shows the latest photo.

-- Up Migration
-- TODO(T-1.1)

-- Down Migration
-- TODO(T-1.1)
