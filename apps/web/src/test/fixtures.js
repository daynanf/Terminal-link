/**
 * Test data for the web tests. Every name starts with "DEV" / "ዴቭ" (team rule: test data can never
 * be mistaken for real terminals). Positions are placed at exact distances north of ORIGIN, so the
 * expected distances in the tests are easy to read.
 */
import { EARTH_RADIUS_M } from '@terminallink/shared';

export const ORIGIN = Object.freeze({ lat: 9.0, lng: 38.75 });

const METRES_PER_DEGREE_LAT = (EARTH_RADIUS_M * Math.PI) / 180;

/** A point `metres` north of `from` (distance along a meridian is exact with haversine). */
export function north(metres, from = ORIGIN) {
  return { lat: from.lat + metres / METRES_PER_DEGREE_LAT, lng: from.lng };
}

let nextId = 1000;

/** A directory terminal summary (the shape GET /api/v1/directory returns). */
export function terminal(overrides = {}) {
  const id = overrides.id ?? nextId++;
  return {
    id,
    nameEn: `DEV Terminal ${id}`,
    nameAm: `ዴቭ ተርሚናል ${id}`,
    hubId: 1,
    ...north(100),
    status: 'Active',
    closedDate: null,
    lastVerifiedDate: '2026-12-01',
    freshness: 'Verified',
    destinationIds: [],
    ...overrides,
  };
}

export const SETTINGS = Object.freeze({
  nearbyRadiusM: 2000,
  widenedRadiusM: 5000,
  freshnessDays: 90,
});

/** A small directory that covers every case the passenger screens handle. */
export function sampleDirectory() {
  return {
    generatedAt: '2026-12-19T08:00:00.000Z',
    settings: { ...SETTINGS },
    hubs: [
      { id: 1, nameEn: 'DEV Piassa', nameAm: 'ዴቭ ፒያሳ' },
      { id: 2, nameEn: 'DEV Megenagna', nameAm: 'ዴቭ መገናኛ' },
    ],
    destinations: [
      { id: 1, nameEn: 'DEV Ayat', nameAm: 'ዴቭ አያት' },
      { id: 2, nameEn: 'DEV Hayat Hospital', nameAm: 'ዴቭ ሐያት ሆስፒታል' },
      { id: 3, nameEn: 'DEV Bole', nameAm: 'ዴቭ ቦሌ' },
      { id: 4, nameEn: 'DEV Old Airport', nameAm: 'ዴቭ አሮጌው ኤርፖርት' },
      { id: 5, nameEn: 'DEV Kality', nameAm: 'ዴቭ ቃሊቲ' },
    ],
    places: [
      { id: 1, nameEn: 'DEV Stadium', nameAm: 'ዴቭ ስታዲየም', type: 'Landmark', ...north(1000) },
      {
        id: 2,
        nameEn: 'DEV Far Village',
        nameAm: 'ዴቭ ሩቅ መንደር',
        type: 'Neighbourhood',
        ...north(8000),
      },
    ],
    terminals: [
      terminal({
        id: 1,
        nameEn: 'DEV Piassa North',
        nameAm: 'ዴቭ ፒያሳ ሰሜን',
        ...north(400),
        destinationIds: [1, 2],
      }),
      terminal({
        id: 2,
        nameEn: 'DEV Piassa South',
        nameAm: 'ዴቭ ፒያሳ ደቡብ',
        ...north(1500),
        lastVerifiedDate: '2026-08-01',
        freshness: 'MayBeOutdated',
        destinationIds: [1, 3],
      }),
      terminal({
        id: 3,
        nameEn: 'DEV Old Airport Stop',
        nameAm: 'ዴቭ አሮጌው ኤርፖርት መቆሚያ',
        ...north(300),
        status: 'Closed',
        closedDate: '2026-10-01',
        destinationIds: [4],
      }),
      terminal({
        id: 4,
        nameEn: 'DEV Megenagna Bay',
        nameAm: 'ዴቭ መገናኛ መቆሚያ',
        hubId: 2,
        ...north(3500),
        destinationIds: [3],
      }),
      terminal({
        id: 5,
        nameEn: 'DEV Bole Old Stop',
        nameAm: 'ዴቭ ቦሌ የቀድሞ',
        hubId: 2,
        ...north(2600),
        status: 'Closed',
        closedDate: '2026-11-12',
        destinationIds: [3],
      }),
    ],
  };
}

/** A fetch Response with a JSON body. */
export function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}
