/**
 * The site photos of a terminal on its detail card (FR9, T-3.3), newest first.
 *
 * Several photos form a strip the passenger swipes sideways (CSS scroll snap). "Previous" and
 * "Next" buttons with a "Photo 2 of 3" counter do the same for mouse, keyboard and screen-reader
 * users. Photos load lazily, so mobile data is spent only on the photos actually looked at.
 */
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useFormatters } from '../../lib/useFormatters.js';

/**
 * @param {{ photos: { url: string, takenDate: string }[], name: string }} props
 *   `name` is the terminal's name in the current language (for the alt text).
 */
export function PhotoGallery({ photos, name }) {
  const { t } = useTranslation();
  const format = useFormatters();
  const stripRef = useRef(null);
  const [index, setIndex] = useState(0);

  if (photos.length === 0) return <p className="detail__no-photo">{t('terminal.noPhoto')}</p>;

  const several = photos.length > 1;

  function show(next) {
    setIndex(next);
    const strip = stripRef.current;
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    strip?.scrollTo?.({
      left: next * strip.clientWidth,
      behavior: reduceMotion ? 'auto' : 'smooth',
    });
  }

  // A swipe moves the strip; keep the counter and buttons in step with what is in view.
  function handleScroll(event) {
    const strip = event.currentTarget;
    if (strip.clientWidth > 0) {
      const inView = Math.round(strip.scrollLeft / strip.clientWidth);
      setIndex(Math.min(Math.max(inView, 0), photos.length - 1));
    }
  }

  return (
    <div className="gallery" role="group" aria-label={t('terminal.photos', { name })}>
      <ul className="gallery__strip" ref={stripRef} onScroll={several ? handleScroll : undefined}>
        {photos.map((photo) => {
          const date = format.date(photo.takenDate);
          return (
            <li key={photo.url} className="gallery__item">
              <figure className="detail__photo">
                <img
                  src={photo.url}
                  alt={t('terminal.photoAlt', { name, date })}
                  loading="lazy"
                  decoding="async"
                />
                <figcaption>{t('terminal.photoTaken', { date })}</figcaption>
              </figure>
            </li>
          );
        })}
      </ul>
      {several ? (
        <div className="gallery__controls">
          <button
            type="button"
            className="button"
            onClick={() => show(index - 1)}
            disabled={index === 0}
          >
            {t('terminal.previousPhoto')}
          </button>
          <span aria-live="polite">
            {t('terminal.photoCount', { current: index + 1, total: photos.length })}
          </span>
          <button
            type="button"
            className="button"
            onClick={() => show(index + 1)}
            disabled={index === photos.length - 1}
          >
            {t('terminal.nextPhoto')}
          </button>
        </div>
      ) : null}
    </div>
  );
}
