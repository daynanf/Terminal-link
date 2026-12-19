-- PhotoFile: the bytes of each site photo, stored in PostgreSQL (T-2.6).
-- Used when PHOTO_STORAGE=database (staging on free hosting, whose server disks are wiped on every
-- restart). Photos are at most 1600 px JPEGs of a few hundred KB, so a pilot's photos fit easily in
-- the database. Kept apart from site_photo so listing photos never reads the bytes.
--
-- No foreign key to site_photo: the file is saved first and the site_photo row second (the upload
-- route removes the file again if the row cannot be written).

-- Up Migration
CREATE TABLE photo_file (
  storage_key text PRIMARY KEY CHECK (storage_key ~ '^[a-f0-9-]{36}\.jpg$'),
  data        bytea NOT NULL CHECK (octet_length(data) BETWEEN 1 AND 5242880),
  created_at  timestamptz NOT NULL DEFAULT now()
);

-- Down Migration
DROP TABLE photo_file;
