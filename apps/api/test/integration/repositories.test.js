import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { setupTestDatabase } from '../helpers/testDb.js';
import {
  createDestination,
  createHub,
  createPhotoRow,
  createTerminal,
  terminalInput,
} from '../helpers/factories.js';
import * as terminals from '../../src/modules/terminals/terminals.repository.js';
import * as destinations from '../../src/modules/destinations/destinations.repository.js';
import * as hubs from '../../src/modules/hubs/hubs.repository.js';
import * as places from '../../src/modules/places/places.repository.js';

let testDb;
beforeAll(async () => {
  testDb = await setupTestDatabase();
});
beforeEach(() => testDb.reset());
afterAll(() => testDb.close());

describe('terminals.repository (T-1.1)', () => {
  it('stores a terminal with its served destinations and reads it back in API shape', async () => {
    const hub = await createHub();
    const d1 = await createDestination({ nameEn: 'DEV Ayat' });
    const d2 = await createDestination({ nameEn: 'DEV Bole' });
    const id = await createTerminal({ hubId: hub.id, destinationIds: [d1.id, d2.id] });

    const terminal = await terminals.findById(id);
    expect(terminal).toMatchObject({
      id,
      hubId: hub.id,
      lat: 9.03,
      lng: 38.75,
      status: 'Active',
      closedDate: null,
      lastVerifiedDate: '2026-11-20',
      verificationSource: 'FieldVisit',
    });
    expect(terminal.servedDestinations.map((sd) => sd.nameEn)).toEqual(['DEV Ayat', 'DEV Bole']);
    expect(terminal.servedDestinations[0]).toMatchObject({ boardingNoteAm: 'ዴቭ መቆሚያ 1' });
  });

  it('updates the record and replaces served destinations atomically', async () => {
    const hub = await createHub();
    const [d1, d2] = [await createDestination(), await createDestination()];
    const id = await createTerminal({ hubId: hub.id, destinationIds: [d1.id] });

    const ok = await terminals.update(
      id,
      terminalInput({
        hubId: hub.id,
        destinationIds: [d2.id],
        status: 'Closed',
        closedDate: '2026-12-01',
      }),
    );
    expect(ok).toBe(true);
    const terminal = await terminals.findById(id);
    expect(terminal.status).toBe('Closed');
    expect(terminal.closedDate).toBe('2026-12-01');
    expect(terminal.servedDestinations.map((sd) => sd.destinationId)).toEqual([d2.id]);
  });

  it('rolls back the whole insert when a served destination is invalid (NFR-6.5)', async () => {
    const hub = await createHub();
    await expect(
      terminals.create(terminalInput({ hubId: hub.id, destinationIds: [999] })),
    ).rejects.toThrow();
    expect(await terminals.findAllForAdmin()).toEqual([]);
  });

  it('returns false when updating a terminal that does not exist', async () => {
    const hub = await createHub();
    const d = await createDestination();
    expect(
      await terminals.update(42, terminalInput({ hubId: hub.id, destinationIds: [d.id] })),
    ).toBe(false);
  });

  it('lists only Active and Closed terminals publicly, with destination ids', async () => {
    const hub = await createHub();
    const d = await createDestination();
    const active = await createTerminal({ hubId: hub.id, destinationIds: [d.id] });
    await createTerminal({ hubId: hub.id, destinationIds: [d.id], status: 'Draft' });
    const closed = await createTerminal({
      hubId: hub.id,
      destinationIds: [d.id],
      status: 'Closed',
      closedDate: '2026-12-01',
    });

    const list = await terminals.findPublicSummaries();
    expect(list.map((t) => t.id)).toEqual([active, closed]);
    expect(list[0].destinationIds).toEqual([d.id]);
    expect(list[0]).not.toHaveProperty('verificationReference');
  });

  it('returns public detail with hub and every photo newest first, and hides Draft terminals', async () => {
    const hub = await createHub({ nameEn: 'DEV Piassa' });
    const d = await createDestination();
    const id = await createTerminal({ hubId: hub.id, destinationIds: [d.id] });
    const older = await createPhotoRow(id, '2026-10-01');
    const latest = await createPhotoRow(id, '2026-11-15');
    const draft = await createTerminal({ hubId: hub.id, destinationIds: [d.id], status: 'Draft' });

    const detail = await terminals.findPublicDetailById(id);
    expect(detail.hub).toEqual({ id: hub.id, nameEn: 'DEV Piassa', nameAm: 'ዴቭ ማዕከል' });
    expect(detail.photos).toEqual([
      { id: latest, takenDate: '2026-11-15' },
      { id: older, takenDate: '2026-10-01' },
    ]);
    expect(await terminals.findPublicDetailById(draft)).toBeNull();
  });
});

describe('hubs, destinations and places repositories', () => {
  it('upserts hubs and destinations by English name, case-insensitively', async () => {
    const first = await hubs.upsertByName({ nameEn: 'DEV Mexico', nameAm: 'ዴቭ ሜክሲኮ' });
    const again = await hubs.upsertByName({ nameEn: 'dev mexico', nameAm: 'ዴቭ ሜክሲኮ 2' });
    expect(again.id).toBe(first.id);
    expect(await hubs.findAll()).toHaveLength(1);
    expect(await hubs.exists(first.id)).toBe(true);
    expect(await hubs.exists(99)).toBe(false);

    const d = await destinations.upsertByName({ nameEn: 'DEV Ayat', nameAm: 'ዴቭ አያት' });
    expect(await destinations.findByNameEn('dev ayat')).toEqual(d);
    expect(await destinations.findExistingIds([d.id, 77])).toEqual([d.id]);
  });

  it('stores places with numeric coordinates', async () => {
    await places.upsertByName({
      nameEn: 'DEV Landmark',
      nameAm: 'ዴቭ ምልክት',
      type: 'Landmark',
      lat: 9.031234,
      lng: 38.752345,
    });
    expect(await places.findAll()).toEqual([
      expect.objectContaining({ nameEn: 'DEV Landmark', lat: 9.031234, lng: 38.752345 }),
    ]);
  });
});
