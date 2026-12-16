-- Owner: T-1.1 (Hubeib Endris)
-- Write the SQL under "Up Migration" and the exact reverse under "Down Migration" (DROP TABLE ...).
-- Rule: once this migration has run on the shared staging database, NEVER edit it: add a new migration
-- with `npm run db:new-migration -- <name>`.
--
-- Table served_destination: association class Terminal x Destination with the boarding point note
-- (SRS Figure 3.5, FR26).
--   terminal_id        integer not null references terminal(id)
--   destination_id     integer not null references destination(id)
--   boarding_note_en   text, <= 120 chars
--   boarding_note_am   text, <= 120 chars
--   primary key (terminal_id, destination_id)
-- Index: (destination_id) - search finds every terminal serving a destination (FR6).

-- Up Migration
-- TODO(T-1.1)

-- Down Migration
-- TODO(T-1.1)
