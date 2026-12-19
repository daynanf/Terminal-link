/**
 * MapPage (SRS Figure 3.6, boundary class): the passenger home screen (T-2.2, T-5.3).
 *
 * Search box on top; the map with markers and the passenger's position; a panel with the nearby
 * list, the search results or the detail card. Data comes from useNearbyTerminals() and the
 * search controller: no distance or matching logic lives here.
 *
 * The map code (Leaflet + MapLibre) is loaded lazily: the list and search work before it arrives,
 * and keep working if it cannot be shown ("Map unavailable", NFR-6.2).
 */
import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { TerminalStatus } from '@terminallink/shared';
import { useNearbyTerminals } from '../locator/useNearbyTerminals.js';
import { buildSearchIndex } from '../search/searchIndex.js';
import { noResult, resolve, suggest } from '../search/searchController.js';
import { SearchBar } from '../search/SearchBar.jsx';
import { SearchResults } from '../search/SearchResults.jsx';
import { TerminalDetailCard } from '../terminal-detail/TerminalDetailCard.jsx';
import { LocationUnavailableBanner } from './LocationUnavailableBanner.jsx';
import { TerminalList } from './TerminalList.jsx';

const BaseMap = lazy(() => import('./BaseMap.jsx'));
const MapLayers = lazy(() => import('./MapLayers.jsx'));

/** Terminals a search result puts on the map. */
function resultTerminals(result) {
  switch (result?.kind) {
    case 'destination':
    case 'place':
      return result.terminals;
    case 'destinationClosed':
      return [...result.closed, ...result.alternatives];
    default:
      return [];
  }
}

function NearbyPanel({ locator, onSelect }) {
  const { t } = useTranslation();
  const { result } = locator;
  if (!result) return null;
  const heading = result.outsidePilotArea
    ? t('locator.nearestHeading')
    : t('locator.nearbyHeading', { km: result.radiusM / 1000 });
  return (
    <>
      {result.outsidePilotArea ? (
        <p className="banner" role="status">
          {t('locator.outsidePilotArea')}
        </p>
      ) : null}
      <TerminalList heading={heading} terminals={result.terminals} onSelect={onSelect} />
    </>
  );
}

/**
 * @param {{ locatorDependencies?: object }} props  injectable data sources for tests
 */
export function MapPage({ locatorDependencies }) {
  const { t } = useTranslation();
  const locator = useNearbyTerminals(locatorDependencies);
  const { directory, position, status } = locator;
  const [searchResult, setSearchResult] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const searchInputRef = useRef(null);

  const index = useMemo(() => (directory ? buildSearchIndex(directory) : null), [directory]);

  // FR4: without a position, send the passenger straight to the search box.
  useEffect(() => {
    if (status === 'fallback') searchInputRef.current?.focus();
  }, [status]);

  function handleSelectSuggestion(selection) {
    const result = resolve(directory, selection, position);
    if (result.kind === 'terminal') {
      setSelectedId(result.terminalId);
    } else {
      setSelectedId(null);
      setSearchResult(result);
    }
  }

  function handleSubmitText(text) {
    // Enter without picking a suggestion: take the best match, or answer "no terminal found".
    const [best] = suggest(index, text);
    if (best) handleSelectSuggestion(best);
    else {
      setSelectedId(null);
      setSearchResult(noResult(directory, text));
    }
  }

  const mapTerminals = useMemo(() => {
    if (searchResult) return resultTerminals(searchResult);
    if (locator.result) return locator.result.terminals;
    return (directory?.terminals ?? []).filter((t) => t.status !== TerminalStatus.Draft);
  }, [searchResult, locator.result, directory]);

  const fitPoints = useMemo(() => {
    if (!searchResult && !locator.result) return [];
    return position ? [position, ...mapTerminals] : mapTerminals;
  }, [searchResult, locator.result, position, mapTerminals]);

  let panel;
  if (selectedId !== null) {
    panel = (
      <TerminalDetailCard
        terminalId={selectedId}
        directory={directory}
        position={position}
        onClose={() => setSelectedId(null)}
        onSelectTerminal={setSelectedId}
      />
    );
  } else if (searchResult) {
    panel = <SearchResults result={searchResult} onSelectTerminal={setSelectedId} />;
  } else if (status === 'located') {
    panel = <NearbyPanel locator={locator} onSelect={setSelectedId} />;
  }

  return (
    <div className="map-page">
      <SearchBar
        index={index}
        inputRef={searchInputRef}
        onSelect={handleSelectSuggestion}
        onSubmitText={handleSubmitText}
        onClear={() => setSearchResult(null)}
      />

      {status === 'loading' ? (
        <div className="banner" role="status">
          <span>{t('locator.locating')}</span>
          <small>{t('locator.privacyNote')}</small>
        </div>
      ) : null}
      {status === 'fallback' ? <LocationUnavailableBanner onRetry={locator.retryLocation} /> : null}
      {status === 'error' ? (
        <div className="banner banner--error" role="alert">
          <span>{t('errors.loadFailed')}</span>
          <button type="button" className="banner__action" onClick={locator.reload}>
            {t('common.retry')}
          </button>
        </div>
      ) : null}

      <div className="map-page__body">
        <div className="map-page__map">
          <Suspense fallback={<div className="map" aria-busy="true" />}>
            <BaseMap>
              <MapLayers
                terminals={mapTerminals}
                position={position}
                fitPoints={fitPoints}
                onSelect={setSelectedId}
              />
            </BaseMap>
          </Suspense>
        </div>
        <div className="map-page__panel">{panel}</div>
      </div>
    </div>
  );
}
