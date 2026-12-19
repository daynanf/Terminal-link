/** The map inside MapPinPicker: tap to place the pin, drag it to adjust. Loaded lazily. */
import L from 'leaflet';
import { Marker, useMapEvents } from 'react-leaflet';
import { BaseMap } from '../../map/BaseMap.jsx';
import { FitToPoints } from '../../map/FitToPoints.jsx';

const pinIcon = L.divIcon({
  className: 'marker marker--active',
  html: '<span class="marker__pin" aria-hidden="true">●</span>',
  iconSize: [32, 32],
  iconAnchor: [16, 32],
});

function ClickToPick({ onPick }) {
  useMapEvents({ click: (event) => onPick(event.latlng) });
  return null;
}

export default function PinMap({ position, onPick, label }) {
  return (
    <BaseMap
      className="map map--picker"
      center={position ?? undefined}
      zoom={position ? 17 : undefined}
    >
      <ClickToPick onPick={onPick} />
      {/* typed coordinates move the map to the pin */}
      <FitToPoints points={position ? [position] : []} />
      {position ? (
        <Marker
          position={[position.lat, position.lng]}
          icon={pinIcon}
          draggable
          title={label}
          alt={label}
          eventHandlers={{ dragend: (event) => onPick(event.target.getLatLng()) }}
        />
      ) : null}
    </BaseMap>
  );
}
