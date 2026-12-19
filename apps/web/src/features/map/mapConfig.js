/** Map settings shared by the passenger map and the admin pin picker. */
import { OSM_ATTRIBUTION, TILE_ATTRIBUTION } from '@terminallink/shared';

/** OpenFreeMap vector style (free, no API key, OpenStreetMap data). */
export const MAP_STYLE_URL = 'https://tiles.openfreemap.org/styles/liberty';

/** Shown on EVERY map view (FR11, ODbL licence, Definition of Done). */
export const MAP_ATTRIBUTION = `${OSM_ATTRIBUTION} | ${TILE_ATTRIBUTION}`;
