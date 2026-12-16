/**
 * About page with the non-official disclaimer and map-data credits (FR11, US-03 AC3, ACM 1.3 and 1.5).
 * Owner: T-3.1 (Hubeib Endris) - extend with sources and team credits.
 */
import { useTranslation } from 'react-i18next';

export function AboutPage() {
  const { t } = useTranslation();
  return (
    <article style={{ padding: 'var(--space-3)' }}>
      <h1>{t('about.title')}</h1>
      <p>{t('about.body')}</p>
      <p>{t('about.mapData')}</p>
    </article>
  );
}
