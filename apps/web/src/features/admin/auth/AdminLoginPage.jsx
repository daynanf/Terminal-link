/**
 * AdminLoginPage (SRS Figure 3.7, boundary class): email + password form (FR21, UC09).
 * Owner: T-1.4 (Gebremariam Godad). Calls signIn() from services/adminApi.js, then goes to /admin/terminals.
 * Show admin.signIn.failed for any failed attempt (never say which field was wrong, NFR-10.4).
 */
import { Placeholder } from '../../../components/Placeholder.jsx';

export function AdminLoginPage() {
  return <Placeholder name="AdminLoginPage" task="T-1.4" owner="Gebremariam Godad" />;
}
