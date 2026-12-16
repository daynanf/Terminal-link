-- Owner: T-5.1 (Hubeib Endris)
-- Write the SQL under "Up Migration" and the exact reverse under "Down Migration" (DROP TABLE ...).
-- Rule: once this migration has run on the shared staging database, NEVER edit it: add a new migration
-- with `npm run db:new-migration -- <name>`.
--
-- Table place: gazetteer of neighbourhoods and landmarks for search without location (US-05, FR26).
--   id        integer generated always as identity primary key
--   name_en   text not null, <= 80 chars
--   name_am   text not null, <= 80 chars
--   type      text not null CHECK (type in ('Neighbourhood','Landmark'))
--   lat, lng  numeric(9,6) not null, same Addis Ababa CHECKs as terminal

-- Up Migration
-- TODO(T-5.1)

-- Down Migration
-- TODO(T-5.1)
