/**
 * Route table of the passenger site and the admin site (SRS Figure 3.24, navigational paths).
 * Owner: T-2.1 (Fikiretsion Tasew).
 *
 * TODO(T-2.1): lazy-load the admin routes (React.lazy) so passengers never download admin code
 * (NFR-5.1: initial download <= 500 KB compressed).
 */
import { AppLayout } from './AppLayout.jsx';
import { MapPage } from '../features/map/MapPage.jsx';
import { AboutPage } from '../pages/AboutPage.jsx';
import { NotFoundPage } from '../pages/NotFoundPage.jsx';
import { AdminLoginPage } from '../features/admin/auth/AdminLoginPage.jsx';
import { RequireAdmin } from '../features/admin/auth/RequireAdmin.jsx';
import { AdminTerminalListPage } from '../features/admin/terminals/AdminTerminalListPage.jsx';
import { TerminalEditorForm } from '../features/admin/terminals/TerminalEditorForm.jsx';

export const routes = [
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: <MapPage /> },
      { path: 'about', element: <AboutPage /> },
      { path: 'admin/login', element: <AdminLoginPage /> },
      {
        path: 'admin',
        element: <RequireAdmin />,
        children: [
          { path: 'terminals', element: <AdminTerminalListPage /> },
          { path: 'terminals/new', element: <TerminalEditorForm /> },
          { path: 'terminals/:terminalId/edit', element: <TerminalEditorForm /> },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
];
