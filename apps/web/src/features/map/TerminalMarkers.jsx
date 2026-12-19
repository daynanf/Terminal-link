/**
 * One marker per terminal (FR8). Each state has its own marker shape AND a text title, so it is
 * never told by colour alone (NFR-2.5): open "●", may be outdated "!", closed "✕".
 * Markers are keyboard-reachable (Leaflet gives them tabindex and Enter = click); selecting one
 * opens the detail card (UC03). The passenger's own position is a separate circle.
 */
import { useMemo } from 'react';
import L from 'leaflet';
import { CircleMarker, Marker, Tooltip } from 'react-leaflet';
import { useTranslation } from 'react-i18next';
import { localized } from '../../lib/localized.js';
import { markerKind } from './markerKind.js';

const MARKERS = {
  active: { symbol: '●', statusKey: 'terminal.status.Active' },
  outdated: { symbol: '!', statusKey: 'terminal.mayBeOutdated' },
  closed: { symbol: '✕', statusKey: 'terminal.status.Closed' },
};

const icons = Object.fromEntries(
  Object.entries(MARKERS).map(([kind, { symbol }]) => [
    kind,
    L.divIcon({
      className: `marker marker--${kind}`,
      html: `<span class="marker__pin" aria-hidden="true">${symbol}</span>`,
      iconSize: [32, 32],
      iconAnchor: [16, 32],
    }),
  ]),
);

export function TerminalMarkers({ terminals, onSelect }) {
  const { t, i18n } = useTranslation();

  return terminals.map((terminal) => {
    const kind = markerKind(terminal);
    const title = `${localized(terminal, i18n.language)} – ${t(MARKERS[kind].statusKey)}`;
    return (
      <Marker
        key={terminal.id}
        position={[terminal.lat, terminal.lng]}
        icon={icons[kind]}
        title={title}
        alt={title}
        eventHandlers={{ click: () => onSelect?.(terminal.id) }}
      />
    );
  });
}

export function PositionMarker({ position }) {
  const { t } = useTranslation();
  const center = useMemo(() => [position.lat, position.lng], [position.lat, position.lng]);
  return (
    <CircleMarker center={center} radius={9} pathOptions={{ className: 'position-marker' }}>
      <Tooltip>{t('map.yourPosition')}</Tooltip>
    </CircleMarker>
  );
}
