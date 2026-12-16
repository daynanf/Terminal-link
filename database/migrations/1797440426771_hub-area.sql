-- Owner: T-1.1 (Hubeib Endris)
-- Write the SQL under "Up Migration" and the exact reverse under "Down Migration" (DROP TABLE ...).
-- Rule: once this migration has run on the shared staging database, NEVER edit it: add a new migration
-- with `npm run db:new-migration -- <name>`.
--
-- Table hub_area: the pilot interchange areas (SRS Table 3.19). Hubs are DATA (NFR-8.2).
--   id           integer generated always as identity primary key
--   name_en      text not null, <= 80 chars, unique
--   name_am      text not null, <= 80 chars, unique
-- Insert the 5 pilot hubs in the seed/import, not here: Bole, Megenagna, Mexico, Arat Kilo, Piassa.

-- Up Migration
-- TODO(T-1.1)

-- Down Migration
-- TODO(T-1.1)
