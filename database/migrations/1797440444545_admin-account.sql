-- AdminAccount: pilot administrators. Only name and email are stored (NFR-10.7);
-- the password only as a bcrypt hash (NFR-10.3). Owner: T-1.4 (Gebremariam Godad).
-- Once this migration has run on staging it is frozen: change the schema with a NEW migration.

-- Up Migration
CREATE TABLE admin_account (
  id                integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name              text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 80),
  email             text NOT NULL CHECK (position('@' IN email) > 1),
  password_hash     text NOT NULL,
  -- NFR-10.4: 5 failures within 15 minutes lock the account for 30 minutes.
  failed_attempts   integer NOT NULL DEFAULT 0 CHECK (failed_attempts >= 0),
  first_failed_at   timestamptz,
  locked_until      timestamptz,
  last_signed_in_at timestamptz,
  created_at        timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX admin_account_email_key ON admin_account (lower(email));

-- Down Migration
DROP TABLE admin_account;
