/**
 * MapPage (SRS Figure 3.6, boundary class): the passenger home screen.
 * Owner: T-2.2 (Beza Berhanu); location fallback banner T-5.3 (Beza Berhanu).
 *
 * Composes: SearchBar (T-4.2) on top, BaseMap with TerminalMarkers, the nearby TerminalList,
 * LocationUnavailableBanner when the locator falls back, and TerminalDetailCard (T-3.1) when a
 * terminal is selected. Gets data from useNearbyTerminals() (T-2.3) - no distance logic in here.
 *
 * Acceptance (US-02, US-03 AC3): markers + list sorted by distance, own position marked,
 * "© OpenStreetMap contributors" always visible; NFR-6.2: list still works if tiles fail ("Map unavailable").
 */
import { Placeholder } from '../../components/Placeholder.jsx';

export function MapPage() {
  return (
    <Placeholder name="MapPage" task="T-2.2" owner="Beza Berhanu">
      Map, markers and nearby list. Search bar (T-4.2), detail card (T-3.1) and location banner
      (T-5.3) are placed here.
    </Placeholder>
  );
}
