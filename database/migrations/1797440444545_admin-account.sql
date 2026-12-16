-- Owner: T-1.4 (Gebremariam Godad)
-- Write the SQL under "Up Migration" and the exact reverse under "Down Migration" (DROP TABLE ...).
-- Rule: once this migration has run on the shared staging database, NEVER edit it: add a new migration
-- with `npm run db:new-migration -- <name>`.
--
-- Table admin_account (SRS Table 3.19, NFR-10.3, NFR-10.7: store only name and email).
--   id               integer generated always as identity primary key
--   name             text not null
--   email            text not null, unique on lower(email)
--   password_hash    text not null   (bcrypt; the password itself is never stored)
--   failed_attempts  integer not null default 0     (NFR-10.4 lockout)
--   locked_until     timestamptz
--   created_at       timestamptz not null default now()

-- Up Migration
-- TODO(T-1.4)

-- Down Migration
-- TODO(T-1.4)
