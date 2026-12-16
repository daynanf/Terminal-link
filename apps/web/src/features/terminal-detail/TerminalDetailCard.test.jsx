import { describe, it } from 'vitest';

// Owner: T-3.3 (Biniam Wale). Covers US-03 AC1-AC3 and NFR-2.5.
describe('TerminalDetailCard', () => {
  it.todo(
    'shows both names, served destinations with boarding notes, photo date, last-verified date and source',
  );
  it.todo('shows the distance only when a position is known');
  it.todo('shows "May be outdated" as TEXT for a terminal verified more than 90 days ago');
  it.todo('shows "Closed since <date>" and up to 3 alternatives for a Closed terminal');
  it.todo('shows the non-official AATB notice');
  it.todo('renders in Amharic when the language is am');
});
