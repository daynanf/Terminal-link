-- SitePhoto: recognition photos of a terminal (composition with terminal, SRS Figure 3.5).
-- Owner: T-1.1 (Hubeib Endris); file handling T-3.2 (Gebremariam Godad).
-- Once this migration has run on staging it is frozen: change the schema with a NEW migration.

-- Up Migration
CREATE TABLE site_photo (
  id           integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  terminal_id  integer NOT NULL REFERENCES terminal (id) ON DELETE CASCADE,
  storage_key  text NOT NULL UNIQUE,
  content_type text NOT NULL CHECK (content_type IN ('image/jpeg')),
  width        integer NOT NULL CHECK (width BETWEEN 1 AND 1600),
  height       integer NOT NULL CHECK (height BETWEEN 1 AND 1600),
  taken_date   date NOT NULL,
  created_at   timestamptz NOT NULL DEFAULT now()
);

-- The detail card shows the most recent photo.
CREATE INDEX site_photo_terminal_latest_idx ON site_photo (terminal_id, taken_date DESC, id DESC);

-- Down Migration
DROP TABLE site_photo;
