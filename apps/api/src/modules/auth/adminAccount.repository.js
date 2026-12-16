/**
 * Entity access for AdminAccount (name, email, password_hash). Owner: T-1.4 (Gebremariam Godad).
 * Passwords are stored ONLY as bcrypt hashes (NFR-10.3). Never return password_hash to a route.
 * TODO(T-1.4): findByEmail(email), create({ name, email, passwordHash }).
 */
import { notImplemented } from '../../lib/httpErrors.js';

export async function findByEmail(email) {
  void email;
  throw notImplemented('T-1.4 adminAccount.repository.findByEmail');
}
