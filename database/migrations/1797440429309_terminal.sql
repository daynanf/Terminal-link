-- Terminal (SRS Table 3.20, Figure 3.23). Enum strings match packages/shared/src/enums.js.
-- Terminals are never deleted: they are closed (NFR-1.8).
-- Owner: T-1.1 (Hubeib Endris).
-- Once this migration has run on staging it is frozen: change the schema with a NEW migration.

-- Up Migration
CREATE TABLE terminal (
  id                      integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name_en                 text NOT NULL CHECK (char_length(name_en) BETWEEN 1 AND 80),
  name_am                 text NOT NULL CHECK (char_length(name_am) BETWEEN 1 AND 80),
  hub_id                  integer NOT NULL REFERENCES hub_area (id),
  lat                     numeric(9, 6) NOT NULL CHECK (lat BETWEEN 8.83 AND 9.10),
  lng                     numeric(9, 6) NOT NULL CHECK (lng BETWEEN 38.65 AND 38.91),
  location_description_en text CHECK (char_length(location_description_en) <= 300),
  location_description_am text CHECK (char_length(location_description_am) <= 300),
  status                  text NOT NULL CHECK (status IN ('Draft', 'Active', 'Closed')),
  closed_date             date,
  last_verified_date      date NOT NULL,
  verification_source     text NOT NULL
                          CHECK (verification_source IN ('FieldVisit', 'ApprovedReport', 'OpenDataImport')),
  verification_reference  text,
  -- Set by the daily job (FR31, a later sprint); Sprint 1 derives freshness when reading.
  freshness               text NOT NULL DEFAULT 'Verified'
                          CHECK (freshness IN ('Verified', 'MayBeOutdated')),
  created_at              timestamptz NOT NULL DEFAULT now(),
  updated_at              timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT terminal_closed_date_check CHECK ((status = 'Closed') = (closed_date IS NOT NULL)),
  -- FR27 / BR-15: open-data records stay Draft until a field verification replaces the source.
  CONSTRAINT terminal_open_data_is_draft CHECK (verification_source <> 'OpenDataImport' OR status = 'Draft')
);

CREATE UNIQUE INDEX terminal_name_en_key ON terminal (lower(name_en));
CREATE INDEX terminal_status_idx ON terminal (status);
CREATE INDEX terminal_hub_id_idx ON terminal (hub_id);

-- Down Migration
DROP TABLE terminal;
