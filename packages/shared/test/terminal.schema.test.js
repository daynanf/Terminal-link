import { describe, it } from 'vitest';

// Owner: T-1.7 (Dagmawi Tesfu). Covers US-01 acceptance criteria 2 and 3.
describe('validateTerminalInput', () => {
  it.todo(
    'accepts a complete Active terminal with both names, coordinates, one destination and a verification date',
  );
  it.todo(
    'names every missing mandatory field (nameEn, nameAm, hubId, coordinates, destinations, date, source)',
  );
  it.todo('rejects coordinates outside the Addis Ababa bounding box');
  it.todo('rejects a verification date in the future');
  it.todo('rejects names longer than 80 characters and boarding notes longer than 120');
  it.todo('requires closedDate when status is Closed');
  it.todo('forces status Draft when verificationSource is OpenDataImport (FR27)');
});
