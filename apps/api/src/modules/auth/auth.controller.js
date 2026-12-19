/**
 * AuthController (SRS Figure 3.7): signIn(email, password). Owner: T-1.4 (Gebremariam Godad).
 *
 * Every failure (unknown email, wrong password, locked account) gives the SAME result, so nobody can
 * learn which emails are registered (NFR-10.4).
 */
import {
  SIGN_IN_ATTEMPT_WINDOW_MINUTES,
  SIGN_IN_LOCK_MINUTES,
  SIGN_IN_MAX_FAILED_ATTEMPTS,
} from '@terminallink/shared';
import { verifyPassword } from '../../lib/passwords.js';
import * as accounts from './adminAccount.repository.js';

/**
 * @returns {Promise<{ id: number, name: string, email: string } | null>} the admin, or null on any failure
 */
export async function signIn(email, password) {
  const account = await accounts.findForSignIn(email);
  // Always run one bcrypt comparison so the response time does not reveal unknown emails.
  const passwordMatches = await verifyPassword(password, account?.passwordHash);
  if (!account) return null;

  if (await accounts.isLocked(account.id)) return null;

  if (!passwordMatches) {
    await accounts.recordFailedAttempt(account.id, {
      windowMinutes: SIGN_IN_ATTEMPT_WINDOW_MINUTES,
      maxAttempts: SIGN_IN_MAX_FAILED_ATTEMPTS,
      lockMinutes: SIGN_IN_LOCK_MINUTES,
    });
    return null;
  }

  await accounts.recordSuccessfulSignIn(account.id);
  return { id: account.id, name: account.name, email: account.email };
}

export const findAdmin = (adminId) => accounts.findById(adminId);
