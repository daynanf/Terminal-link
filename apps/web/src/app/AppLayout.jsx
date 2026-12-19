/**
 * Page frame shared by every page: header with navigation, main content, footer with the
 * non-official notice and the About link (FR11, SRS Figure 3.24). Usable from 360 px (NFR-2.2).
 * The language toggle is US-06 (Sprint 2): it goes into .app__header-actions.
 */
import { Link, NavLink, Outlet } from 'react-router';
import { useTranslation } from 'react-i18next';

export function AppLayout() {
  const { t } = useTranslation();

  return (
    <div className="app">
      <a className="skip-link" href="#main">
        {t('nav.skipToContent')}
      </a>
      <header className="app__header">
        <Link to="/" className="app__brand">
          {t('app.name')}
        </Link>
        <nav className="app__nav" aria-label={t('nav.label')}>
          <NavLink to="/" end>
            {t('nav.home')}
          </NavLink>
          <NavLink to="/about">{t('nav.about')}</NavLink>
        </nav>
      </header>
      <main id="main" className="app__main">
        <Outlet />
      </main>
      <footer className="app__footer">
        <span>{t('disclaimer.nonOfficial')}</span> · <Link to="/about">{t('nav.about')}</Link>
      </footer>
    </div>
  );
}
