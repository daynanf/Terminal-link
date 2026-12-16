/**
 * TerminalEditorForm (SRS Figure 3.7, boundary class). Owner: T-1.3 (Beza Berhanu).
 * Used for /admin/terminals/new and /admin/terminals/:terminalId/edit.
 *
 * Fields (US-01, FR26, FR27): nameEn, nameAm, hub, location (MapPinPicker), locationDescriptionEn/Am,
 * served destinations (pick existing or create; boarding note <= 120 chars each), photo upload with
 * date taken (T-3.2 endpoint), status, lastVerifiedDate, verificationSource.
 *
 * Validate with validateTerminalInput() from @terminallink/shared BEFORE sending (same rules as the API),
 * and show the API's field errors (ApiError.fields) next to each field, translated (US-01 AC2).
 */
import { Placeholder } from '../../../components/Placeholder.jsx';

export function TerminalEditorForm() {
  return <Placeholder name="TerminalEditorForm" task="T-1.3" owner="Beza Berhanu" />;
}
