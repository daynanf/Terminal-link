/**
 * Leaflet map with OpenFreeMap vector tiles (T-2.2). Centred on the pilot area until a position is
 * known (FR4). Children are react-leaflet layers (markers, the passenger's position).
 *
 * This module pulls in Leaflet and MapLibre (the largest code in the app), so pages load it with
 * React.lazy: the list and search are usable before the map code has arrived (NFR-5.1).
 */
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { MAP_DEFAULT_CENTER, MAP_DEFAULT_ZOOM } from '@terminallink/shared';
import 'leaflet/dist/leaflet.css';
import { LeafletMapContainer } from './LeafletMapContainer.jsx';
import { VectorTileLayer } from './VectorTileLayer.jsx';

/**
 * @param {{ center?: {lat:number,lng:number}, zoom?: number, className?: string,
 *           children?: React.ReactNode, onUnavailable?: () => void }} props
 */
export function BaseMap({
  center = MAP_DEFAULT_CENTER,
  zoom = MAP_DEFAULT_ZOOM,
  className = 'map',
  children,
  onUnavailable,
}) {
  const { t } = useTranslation();
  const [unavailable, setUnavailable] = useState(false);

  const handleUnavailable = useCallback(() => {
    setUnavailable(true);
    onUnavailable?.();
  }, [onUnavailable]);

  if (unavailable) {
    return (
      <div className={`${className} map--unavailable`} role="status">
        {t('map.unavailable')}
      </div>
    );
  }

  return (
    <div className={className} role="region" aria-label={t('map.label')}>
      <LeafletMapContainer center={[center.lat, center.lng]} zoom={zoom} className="map__canvas">
        <VectorTileLayer onUnavailable={handleUnavailable} />
        {children}
      </LeafletMapContainer>
    </div>
  );
}

export default BaseMap;
