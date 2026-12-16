/**
 * Leaflet map with OpenFreeMap vector tiles. Owner: T-2.2 (Beza Berhanu).
 *
 * TODO(T-2.2):
 *  - react-leaflet <MapContainer> centred on MAP_DEFAULT_CENTER / MAP_DEFAULT_ZOOM;
 *  - vector tiles through @maplibre/maplibre-gl-leaflet with style 'https://tiles.openfreemap.org/styles/liberty'
 *    (Leaflet cannot draw vector tiles by itself);
 *  - attribution OSM_ATTRIBUTION + TILE_ATTRIBUTION from @terminallink/shared on EVERY map view (FR11, DoD);
 *  - import 'leaflet/dist/leaflet.css' here, not globally;
 *  - report tile-load failure to the parent so it can show "Map unavailable" (NFR-6.2).
 */
export function BaseMap() {
  return null;
}
