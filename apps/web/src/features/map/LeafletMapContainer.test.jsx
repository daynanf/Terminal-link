import { StrictMode, Suspense, lazy } from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { Marker, useMap } from 'react-leaflet';
import L from 'leaflet';
import { describe, expect, it } from 'vitest';
import { LeafletMapContainer } from './LeafletMapContainer.jsx';

const icon = L.divIcon({ className: 'test-marker', html: 'pin' });
const CENTER = [9.03, 38.74];

let seenMaps = [];
function RecordMap() {
  seenMaps.push(useMap());
  return null;
}

/** A child that loads lazily, like MapLayers: it suspends after the map is on the page. */
const LazyMarker = lazy(async () => ({
  default: () => <Marker position={CENTER} icon={icon} title="Lazy terminal" />,
}));

function renderMap(children) {
  return render(
    <StrictMode>
      <Suspense fallback={<p>loading</p>}>
        <LeafletMapContainer center={CENTER} zoom={13} className="map__canvas">
          {children}
        </LeafletMapContainer>
      </Suspense>
    </StrictMode>,
  );
}

describe('LeafletMapContainer', () => {
  it('keeps a live map under StrictMode, so markers can be added', async () => {
    seenMaps = [];
    renderMap(
      <>
        <RecordMap />
        <Marker position={CENTER} icon={icon} title="Terminal" />
      </>,
    );

    expect(await screen.findByTitle('Terminal')).toBeInTheDocument();
    expect(new Set(seenMaps).size).toBe(1);
    expect(seenMaps[0].getPane('markerPane')).toBeDefined();
  });

  it('survives a lazy child suspending after the map is shown', async () => {
    renderMap(<LazyMarker />);
    expect(await screen.findByTitle('Lazy terminal')).toBeInTheDocument();
  });

  it('removes the map once the element leaves the page', async () => {
    seenMaps = [];
    const { unmount } = renderMap(<RecordMap />);
    await waitFor(() => expect(seenMaps.length).toBeGreaterThan(0));
    const map = seenMaps[0];

    unmount();

    await waitFor(() => expect(map.getPane('markerPane')).toBeUndefined());
  });
});
