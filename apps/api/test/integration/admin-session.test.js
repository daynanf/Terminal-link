import { describe, it } from 'vitest';

// Owner: T-1.4 (Gebremariam Godad) with T-1.7 (Dagmawi Tesfu). Covers FR21, NFR-10.3, NFR-10.5.
describe('admin session', () => {
  it.todo('signs in with a correct email and password and sets an httpOnly cookie');
  it.todo('returns the same 401 message for an unknown email and for a wrong password');
  it.todo('signs out and refuses admin routes afterwards');
  it.todo('never returns password_hash');
});
