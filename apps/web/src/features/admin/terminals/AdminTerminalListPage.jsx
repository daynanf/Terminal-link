/**
 * Admin list of every terminal, Draft included (T-1.3): name, hub, status, last-verified date,
 * and "May be outdated" for Active terminals past the freshness period (FR31), so the team knows
 * which sites to revisit. Each name opens the editor.
 */
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { deriveFreshness, todayInAddisAbaba } from '@terminallink/shared';
import { StatusLabel } from '../../../components/StatusLabel.jsx';
import { localized } from '../../../lib/localized.js';
import { useFormatters } from '../../../lib/useFormatters.js';
import { listTerminals } from '../../../services/adminApi.js';

export function AdminTerminalListPage() {
  const { t, i18n } = useTranslation();
  const format = useFormatters();
  const [state, setState] = useState({ status: 'loading', terminals: [] });

  useEffect(() => {
    let cancelled = false;
    listTerminals().then(
      (terminals) => !cancelled && setState({ status: 'loaded', terminals }),
      () => !cancelled && setState({ status: 'error', terminals: [] }),
    );
    return () => {
      cancelled = true;
    };
  }, []);

  const today = todayInAddisAbaba();

  return (
    <article className="page page--wide">
      <div className="page__title-row">
        <h1>{t('admin.terminals.title')}</h1>
        <Link to="/admin/terminals/new" className="button button--primary button--link">
          {t('admin.terminals.new')}
        </Link>
      </div>

      {state.status === 'loading' ? <p role="status">{t('common.loading')}</p> : null}
      {state.status === 'error' ? <p role="alert">{t('common.error')}</p> : null}
      {state.status === 'loaded' && state.terminals.length === 0 ? (
        <p>{t('admin.terminals.empty')}</p>
      ) : null}

      {state.terminals.length > 0 ? (
        <div className="table-scroll">
          <table className="table">
            <thead>
              <tr>
                <th scope="col">{t('admin.terminals.columns.name')}</th>
                <th scope="col">{t('admin.terminals.columns.hub')}</th>
                <th scope="col">{t('admin.terminals.columns.status')}</th>
                <th scope="col">{t('admin.terminals.columns.lastVerified')}</th>
              </tr>
            </thead>
            <tbody>
              {state.terminals.map((terminal) => (
                <tr key={terminal.id}>
                  <th scope="row">
                    <Link to={`/admin/terminals/${terminal.id}/edit`}>
                      {localized(terminal, i18n.language)}
                    </Link>
                  </th>
                  <td>{localized(terminal, i18n.language, 'hubName')}</td>
                  <td>{t(`terminal.status.${terminal.status}`)}</td>
                  <td>
                    {format.date(terminal.lastVerifiedDate)}{' '}
                    <StatusLabel
                      status={terminal.status}
                      freshness={deriveFreshness(terminal, today)}
                      closedDate={terminal.closedDate}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </article>
  );
}
