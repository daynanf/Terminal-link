/**
 * Entity access for AdminAccount. Owner: T-1.4 (Gebremariam Godad).
 * password_hash is read ONLY by findForSignIn(); nothing returns it to a route.
 */
import { query } from '../../db/pool.js';

const PUBLIC_COLUMNS = `id, name, email`;

/** Account with hash and lockout state, for sign-in only. */
export async function findForSignIn(email) {
  const { rows } = await query(
    `SELECT id, name, email, password_hash AS "passwordHash", failed_attempts AS "failedAttempts",
            first_failed_at AS "firstFailedAt", locked_until AS "lockedUntil"
     FROM admin_account WHERE lower(email) = lower($1)`,
    [email],
  );
  return rows[0] ?? null;
}

export async function findById(adminId) {
  const { rows } = await query(`SELECT ${PUBLIC_COLUMNS} FROM admin_account WHERE id = $1`, [
    adminId,
  ]);
  return rows[0] ?? null;
}

export async function create({ name, email, passwordHash }) {
  const { rows } = await query(
    `INSERT INTO admin_account (name, email, password_hash) VALUES ($1, $2, $3)
     RETURNING ${PUBLIC_COLUMNS}`,
    [name, email, passwordHash],
  );
  return rows[0];
}

/**
 * Records a failed attempt (NFR-10.4): attempts are counted inside a window; reaching the limit
 * locks the account and restarts the count.
 */
export async function recordFailedAttempt(adminId, { windowMinutes, maxAttempts, lockMinutes }) {
  await query(
    `UPDATE admin_account SET
       failed_attempts = CASE
         WHEN first_failed_at IS NULL OR first_failed_at < now() - make_interval(mins => $2) THEN 1
         ELSE failed_attempts + 1 END,
       first_failed_at = CASE
         WHEN first_failed_at IS NULL OR first_failed_at < now() - make_interval(mins => $2) THEN now()
         ELSE first_failed_at END
     WHERE id = $1`,
    [adminId, windowMinutes],
  );
  await query(
    `UPDATE admin_account
     SET locked_until = now() + make_interval(mins => $3), failed_attempts = 0, first_failed_at = NULL
     WHERE id = $1 AND failed_attempts >= $2`,
    [adminId, maxAttempts, lockMinutes],
  );
}

export async function recordSuccessfulSignIn(adminId) {
  await query(
    `UPDATE admin_account
     SET failed_attempts = 0, first_failed_at = NULL, locked_until = NULL, last_signed_in_at = now()
     WHERE id = $1`,
    [adminId],
  );
}

/** True while the account is locked. */
export async function isLocked(adminId) {
  const { rows } = await query(
    `SELECT locked_until IS NOT NULL AND locked_until > now() AS locked FROM admin_account WHERE id = $1`,
    [adminId],
  );
  return rows[0]?.locked === true;
}
