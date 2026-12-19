-- HubArea: the pilot interchange areas (SRS Table 3.19). Hubs are data, not code (NFR-8.2).
-- Owner: T-1.1 (Hubeib Endris).
-- Once this migration has run on staging it is frozen: change the schema with a NEW migration.

-- Up Migration
CREATE TABLE hub_area (
  id      integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name_en text NOT NULL CHECK (char_length(name_en) BETWEEN 1 AND 80),
  name_am text NOT NULL CHECK (char_length(name_am) BETWEEN 1 AND 80)
);

CREATE UNIQUE INDEX hub_area_name_en_key ON hub_area (lower(name_en));

-- Down Migration
DROP TABLE hub_area;
