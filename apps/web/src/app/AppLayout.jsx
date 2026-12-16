/**
 * Page frame shared by every page: header, main content, footer with the About link (FR11).
 * Owner: T-2.1 (Fikiretsion Tasew).
 *
 * TODO(T-2.1): header menu per SRS Figure 3.24; keep the layout usable from 360 px (NFR-2.2).
 * The language toggle itself is US-06 (Sprint 2) - leave room for it in the header.
 */
import { Link, Outlet } from 'react-router';
import { useTranslation } from 'react-i18next';

export function AppLayout() {
  const { t } = useTranslation();

  return (
    <div className="app">
      <header className="app__header">
        <Link to="/" className="app__brand">
          {t('app.name')}
        </Link>
      </header>
      <main className="app__main">
        <Outlet />
      </main>
      <footer className="app__footer">
        <span>{t('disclaimer.nonOfficial')}</span> · <Link to="/about">{t('nav.about')}</Link>
      </footer>
    </div>
  );
}
