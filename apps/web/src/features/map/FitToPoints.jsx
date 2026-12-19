/** Moves the map so every given point is visible (the passenger and the terminals around them). */
import { useEffect } from 'react';
import { useMap } from 'react-leaflet';

export function FitToPoints({ points }) {
  const map = useMap();
  const key = points.map((p) => `${p.lat},${p.lng}`).join(';');

  useEffect(() => {
    if (points.length === 0) return;
    if (points.length === 1) {
      map.setView([points[0].lat, points[0].lng], Math.max(map.getZoom(), 15));
      return;
    }
    map.fitBounds(
      points.map((p) => [p.lat, p.lng]),
      { padding: [32, 32], maxZoom: 16 },
    );
    // `key` stands for `points`: refit only when the coordinates really change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, key]);

  return null;
}
