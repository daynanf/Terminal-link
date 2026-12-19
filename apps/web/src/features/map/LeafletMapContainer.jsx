/**
 * The Leaflet map element, in place of react-leaflet's <MapContainer>.
 *
 * react-leaflet 5.0.0 removes the map in an effect clean-up and never creates it again. React runs
 * effect clean-ups without unmounting the element: once on purpose in development (StrictMode), and
 * whenever a Suspense boundary hides the map while lazy children load. After that every marker was
 * added to a removed map ("Cannot read properties of undefined (reading 'appendChild')") and the
 * page crashed. Here the map lives as long as its element: a clean-up only removes it once the
 * element has really left the page.
 *
 * Children are ordinary react-leaflet layers and hooks (Marker, useMap, …): they only need the
 * LeafletContext provided below, which always holds the one live map.
 */
import { useEffect, useRef, useState } from 'react';
import { Map as LeafletMap } from 'leaflet';
import { LeafletContext, createLeafletContext } from '@react-leaflet/core';

/**
 * @param {{ center: [number, number], zoom: number, className?: string,
 *           children?: React.ReactNode }} props  `center` and `zoom` set the first view only;
 *   later moves go through the map (FitToPoints), as with <MapContainer>.
 */
export function LeafletMapContainer({ center, zoom, className, children }) {
  const elementRef = useRef(null);
  const mapRef = useRef(null);
  const initialView = useRef({ center, zoom });
  const [context, setContext] = useState(null);

  useEffect(() => {
    const element = elementRef.current;
    if (!mapRef.current) {
      mapRef.current = new LeafletMap(element).setView(
        initialView.current.center,
        initialView.current.zoom,
      );
      setContext(createLeafletContext(mapRef.current));
    }
    const map = mapRef.current;
    return () => {
      // Wait until React has finished: a real unmount has taken the element off the page by then.
      setTimeout(() => {
        if (element.isConnected || mapRef.current !== map) return;
        mapRef.current = null;
        map.remove();
      });
    };
  }, []);

  return (
    <div ref={elementRef} className={className}>
      {context ? <LeafletContext value={context}>{children}</LeafletContext> : null}
    </div>
  );
}
