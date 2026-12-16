-- Owner: T-1.4 (Gebremariam Godad)
-- Write the SQL under "Up Migration" and the exact reverse under "Down Migration" (DROP TABLE ...).
-- Rule: once this migration has run on the shared staging database, NEVER edit it: add a new migration
-- with `npm run db:new-migration -- <name>`.
--
-- Table "session" used by connect-pg-simple for admin sessions (NFR-10.5).
-- Copy the exact table definition from connect-pg-simple's table.sql
-- (node_modules/connect-pg-simple/table.sql): sid varchar primary key, sess json not null,
-- expire timestamp(6) not null, plus the index on expire.

-- Up Migration
-- TODO(T-1.4)

-- Down Migration
-- TODO(T-1.4)
