-- Session store for express-session via connect-pg-simple (NFR-10.5).
-- Same definition as node_modules/connect-pg-simple/table.sql. Owner: T-1.4 (Gebremariam Godad).
-- Once this migration has run on staging it is frozen: change the schema with a NEW migration.

-- Up Migration
CREATE TABLE "session" (
  "sid"    varchar NOT NULL COLLATE "default" PRIMARY KEY,
  "sess"   json NOT NULL,
  "expire" timestamp(6) NOT NULL
);

CREATE INDEX "IDX_session_expire" ON "session" ("expire");

-- Down Migration
DROP TABLE "session";
