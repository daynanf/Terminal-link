-- Place: gazetteer of neighbourhoods and landmarks for search without location (US-05, FR26).
-- Owner: T-5.1 (Hubeib Endris).
-- Once this migration has run on staging it is frozen: change the schema with a NEW migration.

-- Up Migration
CREATE TABLE place (
  id      integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name_en text NOT NULL CHECK (char_length(name_en) BETWEEN 1 AND 80),
  name_am text NOT NULL CHECK (char_length(name_am) BETWEEN 1 AND 80),
  type    text NOT NULL CHECK (type IN ('Neighbourhood', 'Landmark')),
  lat     numeric(9, 6) NOT NULL CHECK (lat BETWEEN 8.83 AND 9.10),
  lng     numeric(9, 6) NOT NULL CHECK (lng BETWEEN 38.65 AND 38.91)
);

CREATE UNIQUE INDEX place_name_en_key ON place (lower(name_en));

-- Down Migration
DROP TABLE place;
