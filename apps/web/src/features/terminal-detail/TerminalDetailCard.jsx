/**
 * TerminalDetailCard (SRS Figure 3.6, boundary class). Owner: T-3.1 (Hubeib Endris).
 *
 * Shows (FR9, US-03): names in Amharic AND English, hub area, location description, served
 * destinations with boarding-point notes, latest photo with its date, status, last-verified date,
 * verification source, distance when the position is known, the "May be outdated" TEXT label
 * (StatusLabel), and the notice "not an official AATB service".
 * Closed terminal (FR10): "Closed since <date>" + up to 3 nearest Active terminals serving the same
 * destinations.
 * "Take Me There" (US-07) and "Report a change" (US-09/10) buttons come in later sprints: do not add them.
 *
 * Data: fetchTerminalDetail(id) from services/directoryApi.js (endpoint T-3.2).
 */
import { Placeholder } from '../../components/Placeholder.jsx';

export function TerminalDetailCard() {
  return <Placeholder name="TerminalDetailCard" task="T-3.1" owner="Hubeib Endris" />;
}
