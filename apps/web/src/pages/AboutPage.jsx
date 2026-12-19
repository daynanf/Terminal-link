/**
 * About page (FR11, US-03 AC3, ACM Code 1.3 and 1.5): what TerminalLink is and is not, how the
 * passenger's location is handled, and the map-data credits.
 */
import { useTranslation } from 'react-i18next';

export function AboutPage() {
  const { t } = useTranslation();
  return (
    <article className="page">
      <h1>{t('about.title')}</h1>
      <p>{t('about.body')}</p>
      <p>
        <strong>{t('disclaimer.nonOfficial')}</strong>
      </p>
      <p>{t('about.privacy')}</p>
      <p>{t('about.mapData')}</p>
    </article>
  );
}
