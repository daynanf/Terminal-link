/**
 * SearchResults (boundary class): the answer to a search (FR6, FR7, FR10, US-04, US-05).
 *  - destination: its open terminals;
 *  - destination served only by closed terminals: those with "Closed since", then open alternatives;
 *  - place: open terminals within 2 km of the place, or a message that there are none;
 *  - no result: "No terminal found for '<text>'" and the pilot hubs, so the passenger knows the
 *    covered area.
 */
import { useTranslation } from 'react-i18next';
import { localized } from '../../lib/localized.js';
import { TerminalList } from '../map/TerminalList.jsx';

export function SearchResults({ result, onSelectTerminal }) {
  const { t, i18n } = useTranslation();
  const name = (item) => localized(item, i18n.language);

  switch (result.kind) {
    case 'destination':
      return (
        <TerminalList
          heading={t('search.resultsForDestination', { name: name(result.destination) })}
          terminals={result.terminals}
          onSelect={onSelectTerminal}
        />
      );

    case 'destinationClosed':
      return (
        <>
          <TerminalList
            heading={t('search.onlyClosed', { name: name(result.destination) })}
            terminals={result.closed}
            onSelect={onSelectTerminal}
          />
          {result.alternatives.length > 0 ? (
            <TerminalList
              heading={t('terminal.alternatives')}
              terminals={result.alternatives}
              onSelect={onSelectTerminal}
            />
          ) : null}
        </>
      );

    case 'place': {
      const values = { name: name(result.place), km: result.radiusM / 1000 };
      return (
        <TerminalList
          heading={t('search.resultsForPlace', values)}
          terminals={result.terminals}
          emptyText={t('search.noTerminalsNearPlace', values)}
          onSelect={onSelectTerminal}
        />
      );
    }

    case 'noResult':
      return (
        <section className="search-results" role="status">
          <p className="search-results__none">{t('search.noResult', { text: result.text })}</p>
          <h2 className="terminal-list__heading">{t('search.pilotHubs')}</h2>
          <ul className="search-results__hubs">
            {result.hubs.map((hub) => (
              <li key={hub.id}>{name(hub)}</li>
            ))}
          </ul>
        </section>
      );

    default:
      return null;
  }
}
