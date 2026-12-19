/**
 * OpenFreeMap vector tiles drawn by MapLibre inside the Leaflet map. Leaflet cannot draw vector
 * tiles itself; @maplibre/maplibre-gl-leaflet puts a MapLibre canvas in Leaflet's tile pane.
 *
 * Calls onUnavailable() when the map cannot be drawn: no WebGL on the phone (the constructor
 * throws) or the style / first tiles fail to load (offline, server down). The parent then shows
 * "Map unavailable" and the list keeps working (NFR-6.2). The reason goes to the console.
 *
 * MapLibre 6 runs its tile parsing in a module worker that it looks for next to its own file. Once
 * Vite has bundled MapLibre that file is gone, the worker fails and every map showed "Map
 * unavailable". The `?url` import makes Vite ship the worker (it has no imports of its own) and
 * hands MapLibre its real address.
 */
import { useEffect } from 'react';
import { useMap } from 'react-leaflet';
import { maplibreGL } from '@maplibre/maplibre-gl-leaflet';
import { setWorkerUrl } from 'maplibre-gl';
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
import 'maplibre-gl/dist/maplibre-gl.css';
import { MAP_ATTRIBUTION, MAP_STYLE_URL } from './mapConfig.js';

setWorkerUrl(maplibreWorkerUrl);

export function VectorTileLayer({ onUnavailable }) {
  const map = useMap();

  useEffect(() => {
    // Our own credit line, present from the first frame (the plugin adds it only after loading).
    map.attributionControl?.addAttribution(MAP_ATTRIBUTION);

    let layer;
    try {
      layer = maplibreGL({
        style: MAP_STYLE_URL,
        attributionControl: { customAttribution: MAP_ATTRIBUTION },
      }).addTo(map);
    } catch (error) {
      console.warn('Map unavailable: MapLibre could not start', error);
      onUnavailable?.();
      return () => map.attributionControl?.removeAttribution(MAP_ATTRIBUTION);
    }

    const glMap = layer.getMaplibreMap();
    let loaded = false;
    const markLoaded = () => (loaded = true);
    // A single missing tile after the map is drawn is not worth hiding the map for.
    const handleError = (event) => {
      if (loaded) return;
      console.warn('Map unavailable: the base map failed to load', event?.error);
      onUnavailable?.();
    };
    glMap.on('load', markLoaded);
    glMap.on('error', handleError);

    return () => {
      glMap.off('load', markLoaded);
      glMap.off('error', handleError);
      map.removeLayer(layer);
      map.attributionControl?.removeAttribution(MAP_ATTRIBUTION);
    };
  }, [map, onUnavailable]);

  return null;
}
