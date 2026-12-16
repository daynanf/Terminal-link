/**
 * AuthController (SRS Figure 3.7): signIn(email, password), signOut().
 * Owner: T-1.4 (Gebremariam Godad).
 *
 * TODO(T-1.4):
 *  - look up the admin by email (adminAccount.repository), compare with bcryptjs.compare();
 *  - on success regenerate the session (prevents session fixation) and store adminId;
 *  - same error for unknown email and wrong password;
 *  - stretch goal / required before the pilot: lockout after SIGN_IN_MAX_FAILED_ATTEMPTS within
 *    SIGN_IN_ATTEMPT_WINDOW_MINUTES for SIGN_IN_LOCK_MINUTES (NFR-10.4).
 */
import { notImplemented } from '../../lib/httpErrors.js';

export async function signIn(email, password) {
  void email;
  void password;
  throw notImplemented('T-1.4 signIn');
}
