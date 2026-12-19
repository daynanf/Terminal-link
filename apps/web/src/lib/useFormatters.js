/** Formatters bound to the current interface language, for use inside components. */
import { useTranslation } from 'react-i18next';
import { formatDate, formatDistance } from './formatters.js';

export function useFormatters() {
  const { t, i18n } = useTranslation();
  return {
    distance: (metres) => formatDistance(metres, t),
    date: (isoDate) => formatDate(isoDate, i18n.language),
  };
}
