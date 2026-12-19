/**
 * AdminLoginPage (SRS Figure 3.7, boundary class): email + password sign-in (FR21, UC09, T-1.4).
 *
 * Every failure shows the same message, which also states the lock-out rule: the page never says
 * which field was wrong or whether the account exists (NFR-10.4).
 */
import { useId, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { signIn } from '../../../services/adminApi.js';

export function AdminLoginPage() {
  const { t } = useTranslation();
  const id = useId();
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    setError(null);
    try {
      await signIn(String(form.get('email')), String(form.get('password')));
      navigate(location.state?.from ?? '/admin/terminals', { replace: true });
    } catch (failure) {
      setError(failure?.status === 401 ? t('admin.signIn.failed') : t('common.error'));
      setPending(false);
    }
  }

  return (
    <article className="page page--narrow">
      <h1>{t('admin.signIn.title')}</h1>
      <form className="form" onSubmit={handleSubmit} noValidate>
        {error ? (
          <p className="form__error" role="alert">
            {error}
          </p>
        ) : null}
        <label htmlFor={`${id}-email`}>{t('admin.signIn.email')}</label>
        <input id={`${id}-email`} name="email" type="email" autoComplete="username" required />
        <label htmlFor={`${id}-password`}>{t('admin.signIn.password')}</label>
        <input
          id={`${id}-password`}
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
        <button type="submit" className="button button--primary" disabled={pending}>
          {t('admin.signIn.submit')}
        </button>
      </form>
    </article>
  );
}
