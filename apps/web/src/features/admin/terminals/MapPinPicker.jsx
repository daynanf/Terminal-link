/**
 * Location picker for the editor (T-1.3): tap the map or drag the pin. The latitude and longitude
 * inputs next to it take values copied from the phone GPS during the field visit (NFR-7.2).
 * A point outside Addis Ababa is refused here, before the form is even validated.
 */
import { Suspense, lazy, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { isInsideAddisAbaba, roundCoordinate } from '@terminallink/shared';

const PinMap = lazy(() => import('./PinMap.jsx'));

/**
 * @param {{ lat: string, lng: string, onChange: (lat: string, lng: string) => void }} props
 */
export function MapPinPicker({ lat, lng, onChange }) {
  const { t } = useTranslation();
  const [refused, setRefused] = useState(false);
  const position = { lat: Number(lat), lng: Number(lng) };
  const hasPosition = lat !== '' && lng !== '' && isInsideAddisAbaba(position);

  function handlePick({ lat: pickedLat, lng: pickedLng }) {
    const picked = { lat: roundCoordinate(pickedLat), lng: roundCoordinate(pickedLng) };
    if (!isInsideAddisAbaba(picked)) {
      setRefused(true);
      return;
    }
    setRefused(false);
    onChange(String(picked.lat), String(picked.lng));
  }

  return (
    <div className="pin-picker">
      <p className="pin-picker__hint">{t('admin.editor.pickOnMap')}</p>
      <Suspense fallback={<div className="map map--picker" aria-busy="true" />}>
        <PinMap
          position={hasPosition ? position : null}
          onPick={handlePick}
          label={t('fields.lat')}
        />
      </Suspense>
      {refused ? (
        <p className="field__error" role="alert">
          {t('admin.editor.pinOutside')}
        </p>
      ) : null}
    </div>
  );
}
