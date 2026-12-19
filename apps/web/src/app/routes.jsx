/**
 * Route table of the passenger site and the admin site (SRS Figure 3.24, navigational paths).
 *
 * The admin pages are lazy routes: their code (forms, the pin picker) is a separate download that
 * passengers never fetch, which keeps the first load small (NFR-5.1: <= 500 KB compressed).
 */
import { AppLayout } from './AppLayout.jsx';
import { RouteErrorPage } from './RouteErrorPage.jsx';
import { MapPage } from '../features/map/MapPage.jsx';
import { AboutPage } from '../pages/AboutPage.jsx';
import { NotFoundPage } from '../pages/NotFoundPage.jsx';

/** Turns a module's named export into the { Component } shape that a lazy route expects. */
const page = (load, name) => async () => ({ Component: (await load())[name] });

export const routes = [
  {
    path: '/',
    element: <AppLayout />,
    errorElement: <RouteErrorPage />,
    children: [
      { index: true, element: <MapPage /> },
      { path: 'about', element: <AboutPage /> },
      {
        path: 'admin/login',
        lazy: page(() => import('../features/admin/auth/AdminLoginPage.jsx'), 'AdminLoginPage'),
      },
      {
        path: 'admin',
        lazy: page(() => import('../features/admin/auth/RequireAdmin.jsx'), 'RequireAdmin'),
        children: [
          {
            path: 'terminals',
            lazy: page(
              () => import('../features/admin/terminals/AdminTerminalListPage.jsx'),
              'AdminTerminalListPage',
            ),
          },
          {
            path: 'terminals/new',
            lazy: page(
              () => import('../features/admin/terminals/TerminalEditorPage.jsx'),
              'TerminalEditorPage',
            ),
          },
          {
            path: 'terminals/:terminalId/edit',
            lazy: page(
              () => import('../features/admin/terminals/TerminalEditorPage.jsx'),
              'TerminalEditorPage',
            ),
          },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
];
