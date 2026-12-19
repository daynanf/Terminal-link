-- ServedDestination: association class Terminal x Destination with the boarding point note
-- (SRS Figure 3.5, FR26). Owner: T-1.1 (Hubeib Endris).
-- Once this migration has run on staging it is frozen: change the schema with a NEW migration.

-- Up Migration
CREATE TABLE served_destination (
  terminal_id      integer NOT NULL REFERENCES terminal (id) ON DELETE CASCADE,
  destination_id   integer NOT NULL REFERENCES destination (id),
  boarding_note_en text CHECK (char_length(boarding_note_en) <= 120),
  boarding_note_am text CHECK (char_length(boarding_note_am) <= 120),
  PRIMARY KEY (terminal_id, destination_id)
);

-- Search finds every terminal serving a destination (FR6).
CREATE INDEX served_destination_destination_id_idx ON served_destination (destination_id);

-- Down Migration
DROP TABLE served_destination;
