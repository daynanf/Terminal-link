/**
 * TerminalEditorForm (SRS Figure 3.7, boundary class), T-1.3, US-01, FR26, FR27.
 * Used for /admin/terminals/new and /admin/terminals/:terminalId/edit.
 *
 * Fields: both names, hub, location (pin or typed coordinates), location descriptions, served
 * destinations with boarding notes (create a destination inline), status (+ closing date),
 * verification date and source (+ report reference), and site photos with the date they were taken
 * (several can be chosen at once, T-1.3).
 *
 * The form is checked with the SAME rules as the server (validateTerminalInput from
 * @terminallink/shared) before anything is sent, and the server's field errors are shown the same
 * way, translated, next to the field (US-01 AC2). The photos are uploaded after the terminal is saved
 * (they need the terminal's id), one request each and one after another: a slow phone connection
 * shows steady progress, and the small API server resizes one image at a time.
 */
import { useEffect, useId, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import {
  TerminalStatus,
  VerificationSource,
  isIsoDate,
  todayInAddisAbaba,
} from '@terminallink/shared';
import { localized } from '../../../lib/localized.js';
import { useFormatters } from '../../../lib/useFormatters.js';
import {
  createTerminal,
  deletePhoto,
  getTerminal,
  listDestinations,
  listHubs,
  listPhotos,
  updateTerminal,
  uploadPhoto,
} from '../../../services/adminApi.js';
import { DestinationRows } from './DestinationRows.jsx';
import { FieldError } from './FieldError.jsx';
import { errorProps } from './fieldErrors.js';
import { MapPinPicker } from './MapPinPicker.jsx';
import {
  emptyValues,
  errorsByField,
  validateForm,
  valuesFromTerminal,
} from './terminalFormModel.js';

function TextField({ formId, name, value, errors, onChange, type = 'text', lang, multiline }) {
  const { t } = useTranslation();
  const Input = multiline ? 'textarea' : 'input';
  return (
    <div className="field">
      <label htmlFor={`${formId}-${name}`}>{t(`fields.${name}`)}</label>
      <Input
        id={`${formId}-${name}`}
        name={name}
        type={multiline ? undefined : type}
        inputMode={type === 'coordinate' ? 'decimal' : undefined}
        lang={lang}
        rows={multiline ? 3 : undefined}
        value={value}
        onChange={(event) => onChange(name, event.target.value)}
        {...errorProps(formId, name, errors)}
      />
      <FieldError formId={formId} error={errors[name]} />
    </div>
  );
}

/**
 * The terminal's photos, newest first, each with a Delete button for a wrong photo (asks first).
 * Passengers see every photo of an Active or Closed terminal on its detail card.
 */
function ExistingPhotos({ terminalId, photos, name, onDeleted }) {
  const { t } = useTranslation();
  const format = useFormatters();
  const [deletingId, setDeletingId] = useState(null);
  const [status, setStatus] = useState(null);

  async function handleDelete(photo, date) {
    if (!window.confirm(t('admin.editor.deletePhotoConfirm', { date }))) return;
    setDeletingId(photo.id);
    setStatus(null);
    try {
      await deletePhoto(terminalId, photo.id);
      onDeleted(photo.id);
      setStatus('deleted');
    } catch {
      setStatus('failed');
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <>
      {status === 'deleted' ? (
        <p className="form__success" role="status">
          {t('admin.editor.photoDeleted')}
        </p>
      ) : null}
      {status === 'failed' ? (
        <p className="form__error" role="alert">
          {t('admin.editor.deletePhotoFailed')}
        </p>
      ) : null}
      {photos.length === 0 ? (
        <p>{t('admin.editor.noPhotos')}</p>
      ) : (
        <ul className="photo-grid" aria-label={t('admin.editor.existingPhotos')}>
          {photos.map((photo) => {
            const date = format.date(photo.takenDate);
            return (
              <li key={photo.id}>
                <img src={photo.url} alt={t('terminal.photoAlt', { name, date })} loading="lazy" />
                <span>{date}</span>
                <button
                  type="button"
                  className="button"
                  onClick={() => handleDelete(photo, date)}
                  disabled={deletingId !== null}
                  aria-label={`${t('admin.editor.deletePhoto')}: ${date}`}
                >
                  {t('admin.editor.deletePhoto')}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

function EditorForm({ getToday }) {
  const { t, i18n } = useTranslation();
  const { terminalId } = useParams();
  const editing = terminalId !== undefined;
  const navigate = useNavigate();
  const location = useLocation();
  const formId = useId();
  const formRef = useRef(null);
  const fileRef = useRef(null);
  const focusErrorsRef = useRef(false);
  // Kept in a ref: a new function on each render must not reload the terminal.
  const getTodayRef = useRef(getToday);

  const [loadStatus, setLoadStatus] = useState('loading');
  const [values, setValues] = useState(null);
  const [hubs, setHubs] = useState([]);
  const [destinations, setDestinations] = useState([]);
  const [photos, setPhotos] = useState([]);
  const [photoFiles, setPhotoFiles] = useState([]);
  const [uploading, setUploading] = useState(null);
  const [takenDate, setTakenDate] = useState(getToday);
  const [errors, setErrors] = useState(() => errorsByField(location.state?.photoErrors));
  const [notice, setNotice] = useState(location.state?.saved ? 'saved' : null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const loads = [listHubs(), listDestinations()];
    if (editing) loads.push(getTerminal(terminalId), listPhotos(terminalId));
    Promise.all(loads).then(
      ([hubList, destinationList, terminal, photoList]) => {
        if (cancelled) return;
        setHubs(hubList);
        setDestinations(destinationList);
        setValues(terminal ? valuesFromTerminal(terminal) : emptyValues(getTodayRef.current()));
        setPhotos(photoList ?? []);
        setLoadStatus('ready');
      },
      (error) => !cancelled && setLoadStatus(error?.status === 404 ? 'notFound' : 'error'),
    );
    return () => {
      cancelled = true;
    };
  }, [editing, terminalId]);

  // After a failed save, move focus to the first field with an error (WCAG 3.3.1).
  useEffect(() => {
    if (!focusErrorsRef.current) return;
    focusErrorsRef.current = false;
    formRef.current?.querySelector('[aria-invalid="true"]')?.focus();
  }, [errors]);

  const setField = (name, value) => setValues((current) => ({ ...current, [name]: value }));

  function showErrors(list) {
    focusErrorsRef.current = true;
    setErrors(errorsByField(list));
    setNotice('saveFailed');
  }

  /** Uploads every chosen photo; returns the field errors to show (none when all went up). */
  async function savePhotos(id) {
    const failed = [];
    let lastErrors = [];
    for (const [index, file] of photoFiles.entries()) {
      setUploading({ current: index + 1, total: photoFiles.length });
      const body = new FormData();
      body.append('photo', file);
      body.append('takenDate', takenDate);
      try {
        await uploadPhoto(id, body);
      } catch (error) {
        failed.push(file.name);
        lastErrors = error?.fields?.length
          ? error.fields
          : [{ field: 'photo', messageKey: 'validation.invalid' }];
      }
    }
    setUploading(null);
    if (failed.length === 0) return [];
    if (photoFiles.length === 1) return lastErrors;
    return [
      {
        field: 'photo',
        messageKey: 'validation.photosNotUploaded',
        params: { failed: failed.length, total: photoFiles.length, files: failed.join(', ') },
      },
    ];
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setNotice(null);
    const checked = validateForm(values, { photoFiles, getToday });
    const hasPhotos = photoFiles.length > 0;
    const photoDateError =
      hasPhotos && !isIsoDate(takenDate)
        ? { field: 'takenDate', messageKey: 'validation.invalidDate' }
        : hasPhotos && takenDate > getToday()
          ? { field: 'takenDate', messageKey: 'validation.futureDate' }
          : null;
    if (!checked.success || photoDateError) {
      showErrors([...(checked.errors ?? []), ...(photoDateError ? [photoDateError] : [])]);
      return;
    }

    setPending(true);
    let saved;
    try {
      saved = editing
        ? await updateTerminal(terminalId, checked.data)
        : await createTerminal(checked.data);
    } catch (error) {
      setPending(false);
      if (error?.fields?.length) showErrors(error.fields);
      else setNotice('error');
      return;
    }

    const photoErrors = hasPhotos ? await savePhotos(saved.id) : [];
    if (!editing) {
      // From now on this is an edit: the URL must say which terminal it is.
      navigate(`/admin/terminals/${saved.id}/edit`, {
        replace: true,
        state: { saved: true, photoErrors },
      });
      return;
    }
    setValues(valuesFromTerminal(saved));
    setPhotos(await listPhotos(saved.id).catch(() => photos));
    setPhotoFiles([]);
    if (fileRef.current) fileRef.current.value = '';
    setErrors(errorsByField(photoErrors));
    setNotice(photoErrors.length ? 'saveFailed' : 'saved');
    setPending(false);
  }

  if (loadStatus === 'loading') {
    return (
      <p className="page" role="status">
        {t('common.loading')}
      </p>
    );
  }
  if (loadStatus !== 'ready') {
    return (
      <div className="page" role="alert">
        <p>{loadStatus === 'notFound' ? t('terminal.notFound') : t('admin.editor.loadFailed')}</p>
        <Link to="/admin/terminals">{t('admin.editor.backToList')}</Link>
      </div>
    );
  }

  const fieldProps = { formId, errors, onChange: setField };
  const title = editing ? t('admin.editor.titleEdit') : t('admin.editor.titleNew');

  return (
    <article className="page">
      <Link to="/admin/terminals">{t('admin.editor.backToList')}</Link>
      <h1>{title}</h1>

      <form ref={formRef} className="form" onSubmit={handleSubmit} noValidate aria-label={title}>
        {notice === 'saved' ? (
          <p className="form__success" role="status">
            {t('admin.terminals.saved')}
          </p>
        ) : null}
        {notice === 'saveFailed' ? (
          <p className="form__error" role="alert">
            {t('admin.editor.saveFailed')}
          </p>
        ) : null}
        {notice === 'error' ? (
          <p className="form__error" role="alert">
            {t('common.error')}
          </p>
        ) : null}

        <fieldset className="form__section">
          <legend>{t('admin.editor.sections.names')}</legend>
          <TextField {...fieldProps} name="nameEn" value={values.nameEn} lang="en" />
          <TextField {...fieldProps} name="nameAm" value={values.nameAm} lang="am" />
        </fieldset>

        <fieldset className="form__section">
          <legend>{t('admin.editor.sections.location')}</legend>
          <div className="field">
            <label htmlFor={`${formId}-hubId`}>{t('fields.hubId')}</label>
            <select
              id={`${formId}-hubId`}
              value={values.hubId}
              onChange={(event) => setField('hubId', event.target.value)}
              {...errorProps(formId, 'hubId', errors)}
            >
              <option value="">{t('admin.editor.chooseHub')}</option>
              {hubs.map((hub) => (
                <option key={hub.id} value={hub.id}>
                  {localized(hub, i18n.language)}
                </option>
              ))}
            </select>
            <FieldError formId={formId} error={errors.hubId} />
          </div>
          <MapPinPicker
            lat={values.lat}
            lng={values.lng}
            onChange={(lat, lng) => setValues((current) => ({ ...current, lat, lng }))}
          />
          <div className="field-row">
            <TextField {...fieldProps} name="lat" type="coordinate" value={values.lat} />
            <TextField {...fieldProps} name="lng" type="coordinate" value={values.lng} />
          </div>
          <TextField
            {...fieldProps}
            name="locationDescriptionEn"
            value={values.locationDescriptionEn}
            lang="en"
            multiline
          />
          <TextField
            {...fieldProps}
            name="locationDescriptionAm"
            value={values.locationDescriptionAm}
            lang="am"
            multiline
          />
        </fieldset>

        <DestinationRows
          formId={formId}
          rows={values.servedDestinations}
          destinations={destinations}
          errors={errors}
          onChange={(rows) => setField('servedDestinations', rows)}
          onDestinationCreated={(destination) =>
            setDestinations((current) =>
              [...current, destination].sort((a, b) => a.nameEn.localeCompare(b.nameEn)),
            )
          }
        />

        <fieldset className="form__section">
          <legend>{t('admin.editor.sections.photo')}</legend>
          {editing ? (
            <ExistingPhotos
              terminalId={terminalId}
              photos={photos}
              name={values.nameEn}
              onDeleted={(photoId) =>
                setPhotos((current) => current.filter((photo) => photo.id !== photoId))
              }
            />
          ) : null}
          <p className="field__help">{t('admin.editor.photoReminder')}</p>
          <div className="field">
            <label htmlFor={`${formId}-photo`}>{t('admin.editor.photoHelp')}</label>
            <input
              ref={fileRef}
              id={`${formId}-photo`}
              type="file"
              accept="image/jpeg,image/png"
              multiple
              onChange={(event) => setPhotoFiles(Array.from(event.target.files ?? []))}
              {...errorProps(formId, 'photo', errors)}
            />
            {photoFiles.length > 0 ? (
              <p className="field__help">
                {t('admin.editor.photosChosen', { count: photoFiles.length })}
              </p>
            ) : null}
            <FieldError formId={formId} error={errors.photo} />
          </div>
          <TextField
            formId={formId}
            errors={errors}
            name="takenDate"
            type="date"
            value={takenDate}
            onChange={(_name, value) => setTakenDate(value)}
          />
        </fieldset>

        <fieldset className="form__section">
          <legend>{t('admin.editor.sections.verification')}</legend>
          <div className="field">
            <label htmlFor={`${formId}-status`}>{t('fields.status')}</label>
            <select
              id={`${formId}-status`}
              value={values.status}
              onChange={(event) => setField('status', event.target.value)}
              {...errorProps(formId, 'status', errors)}
            >
              {Object.values(TerminalStatus).map((status) => (
                <option key={status} value={status}>
                  {t(`terminal.status.${status}`)}
                </option>
              ))}
            </select>
            <FieldError formId={formId} error={errors.status} />
          </div>
          {values.status === TerminalStatus.Closed ? (
            <TextField {...fieldProps} name="closedDate" type="date" value={values.closedDate} />
          ) : null}
          <TextField
            {...fieldProps}
            name="lastVerifiedDate"
            type="date"
            value={values.lastVerifiedDate}
          />
          <div className="field">
            <label htmlFor={`${formId}-verificationSource`}>{t('fields.verificationSource')}</label>
            <select
              id={`${formId}-verificationSource`}
              value={values.verificationSource}
              onChange={(event) => setField('verificationSource', event.target.value)}
              {...errorProps(formId, 'verificationSource', errors)}
            >
              {Object.values(VerificationSource).map((source) => (
                <option key={source} value={source}>
                  {t(`terminal.sources.${source}`, { reference: '' }).trim()}
                </option>
              ))}
            </select>
            <FieldError formId={formId} error={errors.verificationSource} />
          </div>
          {values.verificationSource === VerificationSource.ApprovedReport ? (
            <TextField
              {...fieldProps}
              name="verificationReference"
              value={values.verificationReference}
            />
          ) : null}
        </fieldset>

        <button type="submit" className="button button--primary" disabled={pending}>
          {t('admin.terminals.save')}
        </button>
        <p role="status" className="field__help">
          {uploading ? t('admin.editor.uploadingPhotos', uploading) : null}
        </p>
      </form>
    </article>
  );
}

/**
 * Keyed by terminal: after "Save" on a new terminal the URL becomes /admin/terminals/:id/edit, and
 * the form must start fresh for that terminal (read the "Saved." notice, load its photos).
 */
export function TerminalEditorForm({ getToday = todayInAddisAbaba }) {
  const { terminalId } = useParams();
  return <EditorForm key={terminalId ?? 'new'} getToday={getToday} />;
}
