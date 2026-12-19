/**
 * "Location unavailable – search by destination or place" (FR4, US-02 AC3, T-5.3). Shown when the
 * permission is denied, no position is available, or none arrives within 10 s. The page also moves
 * focus to the search box, so the passenger can type at once and is never left with an empty
 * screen (NFR-6.1).
 */
import { useTranslation } from 'react-i18next';

export function LocationUnavailableBanner({ onRetry }) {
  const { t } = useTranslation();
  return (
    <div className="banner" role="status">
      <span>{t('locator.unavailable')}</span>
      {onRetry ? (
        <button type="button" className="banner__action" onClick={onRetry}>
          {t('locator.tryAgain')}
        </button>
      ) : null}
    </div>
  );
}
