-- Owner: T-1.1 (Hubeib Endris)
-- Write the SQL under "Up Migration" and the exact reverse under "Down Migration" (DROP TABLE ...).
-- Rule: once this migration has run on the shared staging database, NEVER edit it: add a new migration
-- with `npm run db:new-migration -- <name>`.
--
-- Table destination: where taxis depart to (SRS Table 3.19).
--   id        integer generated always as identity primary key
--   name_en   text not null, <= 80 chars
--   name_am   text not null, <= 80 chars
--   unique (lower(name_en)) to avoid duplicates such as 'Megenagna' and 'megenagna'

-- Up Migration
-- TODO(T-1.1)

-- Down Migration
-- TODO(T-1.1)
