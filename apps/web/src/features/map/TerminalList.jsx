/**
 * Accessible list of the terminals shown on the map, nearest first, with name, distance and state
 * (FR2). It is also the whole view when the map cannot load (NFR-6.2). Rows are >= 44 px (NFR-2.3).
 */
import { useTranslation } from 'react-i18next';
import { StatusLabel } from '../../components/StatusLabel.jsx';
import { localized } from '../../lib/localized.js';
import { useFormatters } from '../../lib/useFormatters.js';

/**
 * @param {{ terminals: Array<object & { distanceM?: number }>, onSelect: (id: number) => void,
 *           heading?: string, emptyText?: string }} props
 */
export function TerminalList({ terminals, onSelect, heading, emptyText }) {
  const { t, i18n } = useTranslation();
  const format = useFormatters();

  return (
    <section className="terminal-list" aria-label={heading}>
      {heading ? <h2 className="terminal-list__heading">{heading}</h2> : null}
      {terminals.length === 0 ? (
        <p className="terminal-list__empty">{emptyText ?? t('locator.noTerminals')}</p>
      ) : (
        <ul>
          {terminals.map((terminal) => (
            <li key={terminal.id}>
              <button
                type="button"
                className="terminal-list__item"
                onClick={() => onSelect(terminal.id)}
              >
                <span className="terminal-list__name">{localized(terminal, i18n.language)}</span>
                {terminal.distanceM !== undefined ? (
                  <span className="terminal-list__distance">
                    {t('terminal.distance', { distance: format.distance(terminal.distanceM) })}
                  </span>
                ) : null}
                <StatusLabel
                  status={terminal.status}
                  freshness={terminal.freshness}
                  closedDate={terminal.closedDate}
                />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
