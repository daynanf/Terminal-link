/**
 * Text + colour label for terminal states (FR8, FR10, US-03): "Closed since <date>" or
 * "May be outdated". NFR-2.5: the words are always there; colour and the symbol only add to them.
 * Renders nothing for an up-to-date Active terminal. Reused by the list, the card and search results.
 */
import { Freshness, TerminalStatus } from '@terminallink/shared';
import { useTranslation } from 'react-i18next';
import { useFormatters } from '../lib/useFormatters.js';

/**
 * @param {{ status: string, freshness?: string, closedDate?: string | null }} props
 */
export function StatusLabel({ status, freshness, closedDate }) {
  const { t } = useTranslation();
  const format = useFormatters();

  if (status === TerminalStatus.Closed) {
    return (
      <span className="status status--closed">
        <span aria-hidden="true">✕ </span>
        {t('terminal.closedSince', { date: format.date(closedDate) })}
      </span>
    );
  }
  if (freshness === Freshness.MayBeOutdated) {
    return (
      <span className="status status--outdated">
        <span aria-hidden="true">! </span>
        {t('terminal.mayBeOutdated')}
      </span>
    );
  }
  return null;
}
