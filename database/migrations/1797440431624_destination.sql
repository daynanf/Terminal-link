-- Destination: where taxis depart to, in Amharic and English (SRS Table 3.19).
-- Owner: T-1.1 (Hubeib Endris).
-- Once this migration has run on staging it is frozen: change the schema with a NEW migration.

-- Up Migration
CREATE TABLE destination (
  id      integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name_en text NOT NULL CHECK (char_length(name_en) BETWEEN 1 AND 80),
  name_am text NOT NULL CHECK (char_length(name_am) BETWEEN 1 AND 80)
);

CREATE UNIQUE INDEX destination_name_en_key ON destination (lower(name_en));

-- Down Migration
DROP TABLE destination;
