/**
 * Route guard and frame for /admin/* (T-1.4). Asks the API who is signed in; without a session it
 * sends the admin to the sign-in page and back here afterwards. The SERVER still checks every admin
 * request (NFR-10.5): this guard only decides what to show.
 */
import { useCallback, useEffect, useState } from 'react';
import { Navigate, Outlet, useLocation, useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { getSession, signOut } from '../../../services/adminApi.js';

export function RequireAdmin() {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const [session, setSession] = useState({ status: 'checking', admin: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    getSession().then(
      ({ admin }) => !cancelled && setSession({ status: 'signedIn', admin }),
      (error) =>
        !cancelled &&
        setSession({ status: error?.status === 401 ? 'signedOut' : 'error', admin: null }),
    );
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const handleSignOut = useCallback(async () => {
    try {
      await signOut();
    } finally {
      navigate('/admin/login', { replace: true });
    }
  }, [navigate]);

  if (session.status === 'checking') {
    return (
      <p className="page" role="status">
        {t('common.loading')}
      </p>
    );
  }
  if (session.status === 'signedOut') {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  }
  if (session.status === 'error') {
    return (
      <div className="page" role="alert">
        <p>{t('admin.sessionCheckFailed')}</p>
        <button
          type="button"
          className="button"
          onClick={() => {
            setSession({ status: 'checking', admin: null });
            setAttempt((n) => n + 1);
          }}
        >
          {t('common.retry')}
        </button>
      </div>
    );
  }

  return (
    <div className="admin">
      <div className="admin__bar">
        <span>{t('admin.signedInAs', { name: session.admin.name })}</span>
        <button type="button" className="button" onClick={handleSignOut}>
          {t('admin.signOut')}
        </button>
      </div>
      <Outlet context={{ admin: session.admin }} />
    </div>
  );
}
