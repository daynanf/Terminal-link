/**
 * Route guard for /admin/*: renders the child route when an admin is signed in, otherwise redirects to
 * /admin/login. The SERVER still checks every request (NFR-10.5); this guard is only for navigation.
 * Owner: T-1.4 (Gebremariam Godad).
 *
 * TODO(T-1.4): call getSession(); while loading show common.loading; on 401 <Navigate to="/admin/login" />.
 */
import { Outlet } from 'react-router';
import { Placeholder } from '../../../components/Placeholder.jsx';

export function RequireAdmin() {
  return (
    <Placeholder name="RequireAdmin (route guard)" task="T-1.4" owner="Gebremariam Godad">
      <Outlet />
    </Placeholder>
  );
}
