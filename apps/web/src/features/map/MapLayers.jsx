/** Everything drawn on the passenger map: terminal markers, the passenger's position, the framing. */
import { FitToPoints } from './FitToPoints.jsx';
import { PositionMarker, TerminalMarkers } from './TerminalMarkers.jsx';

export default function MapLayers({ terminals, position, fitPoints, onSelect }) {
  return (
    <>
      <TerminalMarkers terminals={terminals} onSelect={onSelect} />
      {position ? <PositionMarker position={position} /> : null}
      <FitToPoints points={fitPoints} />
    </>
  );
}
