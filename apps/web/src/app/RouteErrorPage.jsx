/**
 * Shown when a page fails to render or a lazy page cannot be downloaded (for example the
 * connection dropped). Keeps the user on a readable page with a way back (NFR-6.2).
 */
import { Link, isRouteErrorResponse, useRouteError } from 'react-router';
import { useTranslation } from 'react-i18next';

export function RouteErrorPage() {
  const { t } = useTranslation();
  const error = useRouteError();
  const notFound = isRouteErrorResponse(error) && error.status === 404;

  return (
    <article className="page" role="alert">
      <h1>{notFound ? t('notFound.title') : t('common.error')}</h1>
      <p>
        <Link to="/">{t('notFound.back')}</Link>
      </p>
    </article>
  );
}
