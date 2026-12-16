import { describe, it } from 'vitest';

// Owner: T-1.7 (Dagmawi Tesfu). Covers US-01 through the API (needs a test database, see README "Testing").
describe('admin terminal API', () => {
  it.todo('refuses every request without a signed-in administrator (401)');
  it.todo('creates an Active terminal with valid data (201) and shows it in the public directory');
  it.todo('returns 422 naming every invalid field and stores nothing');
  it.todo('stores an OpenDataImport record as Draft and keeps it out of the public directory');
  it.todo('closes a terminal instead of deleting it (closedDate set)');
});
