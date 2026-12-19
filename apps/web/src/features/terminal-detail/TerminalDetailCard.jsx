/**
 * TerminalDetailCard (SRS Figure 3.6, boundary class), US-03 / FR9 / FR10.
 *
 * Shows: both names (Amharic AND English), hub, location description, destinations with boarding
 * notes, the latest photo with its date, the state in words (StatusLabel), last-verified date and
 * source, the distance when the position is known, and the "not an official AATB service" notice.
 * A Closed terminal also lists open alternatives (FR10).
 * "Take Me There" (US-07) and "Report a change" (US-09/10) come in later sprints.
 *
 * It is a non-modal dialog beside the map: focus moves to its title when it opens, Escape or the
 * close button returns to the page.
 */
import { useEffect, useId, useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Language, TerminalStatus, haversineMeters } from '@terminallink/shared';
import { StatusLabel } from '../../components/StatusLabel.jsx';
import { localized } from '../../lib/localized.js';
import { useFormatters } from '../../lib/useFormatters.js';
import { TerminalList } from '../map/TerminalList.jsx';
import { closedAlternatives } from './closedAlternatives.js';
import { useTerminalDetail } from './useTerminalDetail.js';

function VerificationLine({ detail }) {
  const { t } = useTranslation();
  const format = useFormatters();
  const source = t(`terminal.sources.${detail.verificationSource}`, {
    reference: detail.verificationReference ?? '',
  }).trim();
  return (
    <p className="detail__meta">
      {t('terminal.lastVerified', { date: format.date(detail.lastVerifiedDate) })} ·{' '}
      {t('terminal.source', { source })}
    </p>
  );
}

function Photo({ detail }) {
  const { t, i18n } = useTranslation();
  const format = useFormatters();
  if (!detail.latestPhoto) return <p className="detail__no-photo">{t('terminal.noPhoto')}</p>;

  const date = format.date(detail.latestPhoto.takenDate);
  return (
    <figure className="detail__photo">
      <img
        src={detail.latestPhoto.url}
        alt={t('terminal.photoAlt', { name: localized(detail, i18n.language), date })}
        loading="lazy"
        decoding="async"
      />
      <figcaption>{t('terminal.photoTaken', { date })}</figcaption>
    </figure>
  );
}

function Details({ detail, directory, position, onSelectTerminal }) {
  const { t, i18n } = useTranslation();
  const format = useFormatters();
  const language = i18n.language;
  const otherLanguage = language === Language.Amharic ? Language.English : Language.Amharic;
  const description = localized(detail, language, 'locationDescription');

  const alternatives = useMemo(() => {
    if (detail.status !== TerminalStatus.Closed || !directory) return [];
    const summary = directory.terminals.find((t) => t.id === detail.id) ?? {
      ...detail,
      destinationIds: detail.servedDestinations.map((d) => d.destinationId),
    };
    return closedAlternatives(summary, directory.terminals);
  }, [detail, directory]);

  return (
    <>
      <p className="detail__other-name" lang={otherLanguage}>
        {localized(detail, otherLanguage)}
      </p>
      <StatusLabel
        status={detail.status}
        freshness={detail.freshness}
        closedDate={detail.closedDate}
      />
      <p className="detail__meta">
        {t('terminal.hub', { name: localized(detail.hub, language) })}
        {position ? (
          <>
            {' · '}
            {t('terminal.distance', {
              distance: format.distance(haversineMeters(position, detail)),
            })}
          </>
        ) : null}
      </p>
      {description ? <p>{description}</p> : null}

      <Photo detail={detail} />

      <h3 className="detail__subheading">{t('terminal.destinations')}</h3>
      <ul className="detail__destinations">
        {detail.servedDestinations.map((served) => {
          const note = localized(served, language, 'boardingNote');
          return (
            <li key={served.destinationId}>
              <strong>{localized(served, language)}</strong>
              {note ? <span className="detail__note"> – {note}</span> : null}
            </li>
          );
        })}
      </ul>

      <VerificationLine detail={detail} />

      {alternatives.length > 0 ? (
        <TerminalList
          heading={t('terminal.alternatives')}
          terminals={alternatives}
          onSelect={onSelectTerminal}
        />
      ) : null}
    </>
  );
}

/**
 * @param {{ terminalId: number, directory?: object | null, position?: {lat:number,lng:number} | null,
 *           onClose: () => void, onSelectTerminal: (id: number) => void,
 *           fetchDetailFn?: (id: number) => Promise<object> }} props
 */
export function TerminalDetailCard({
  terminalId,
  directory = null,
  position = null,
  onClose,
  onSelectTerminal,
  fetchDetailFn,
}) {
  const { t, i18n } = useTranslation();
  const titleId = useId();
  const titleRef = useRef(null);
  const { status, detail, retry } = useTerminalDetail(terminalId, fetchDetailFn);

  useEffect(() => {
    titleRef.current?.focus();
  }, [terminalId, status]);

  const title = detail ? localized(detail, i18n.language) : t('terminal.details');

  return (
    <section
      className="detail"
      role="dialog"
      aria-labelledby={titleId}
      onKeyDown={(event) => event.key === 'Escape' && onClose()}
    >
      <header className="detail__header">
        <h2 id={titleId} ref={titleRef} tabIndex={-1}>
          {title}
        </h2>
        <button type="button" className="detail__close" onClick={onClose}>
          <span aria-hidden="true">✕</span>
          <span className="visually-hidden">{t('common.close')}</span>
        </button>
      </header>

      {status === 'loading' ? <p role="status">{t('common.loading')}</p> : null}
      {status === 'notFound' ? <p role="alert">{t('terminal.notFound')}</p> : null}
      {status === 'error' ? (
        <p role="alert">
          {t('terminal.loadFailed')}{' '}
          <button type="button" onClick={retry}>
            {t('common.retry')}
          </button>
        </p>
      ) : null}
      {status === 'loaded' ? (
        <Details
          detail={detail}
          directory={directory}
          position={position}
          onSelectTerminal={onSelectTerminal}
        />
      ) : null}

      <p className="detail__disclaimer">{t('disclaimer.nonOfficial')}</p>
    </section>
  );
}
