/**
 * Served destinations of a terminal (FR26, US-01): pick an existing destination, add boarding notes
 * (<= 120 characters each), remove a row, or create a destination that is not in the list yet.
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { validateDestinationInput } from '@terminallink/shared';
import { localized } from '../../../lib/localized.js';
import { createDestination } from '../../../services/adminApi.js';
import { FieldError } from './FieldError.jsx';
import { errorProps } from './fieldErrors.js';
import { emptyDestinationRow } from './terminalFormModel.js';

function NewDestination({ formId, onCreated }) {
  const { t } = useTranslation();
  const [values, setValues] = useState({ nameEn: '', nameAm: '' });
  const [errors, setErrors] = useState({});
  const [pending, setPending] = useState(false);
  const id = `${formId}-new-destination`;

  async function handleCreate() {
    const result = validateDestinationInput(values);
    if (!result.success) {
      setErrors(Object.fromEntries(result.errors.map((e) => [e.field, e])));
      return;
    }
    setPending(true);
    try {
      const destination = await createDestination(result.data);
      setValues({ nameEn: '', nameAm: '' });
      setErrors({});
      onCreated(destination);
    } catch (error) {
      const fields = error?.fields?.length
        ? error.fields
        : [{ field: 'nameEn', messageKey: 'validation.invalid' }];
      setErrors(Object.fromEntries(fields.map((e) => [e.field, e])));
    } finally {
      setPending(false);
    }
  }

  // Not a nested <form> (invalid HTML): a group with its own button.
  return (
    <fieldset className="subform">
      <legend>{t('admin.editor.newDestination')}</legend>
      {['nameEn', 'nameAm'].map((field) => (
        <div className="field" key={field}>
          <label htmlFor={`${id}-${field}`}>{t(`fields.${field}`)}</label>
          <input
            id={`${id}-${field}`}
            value={values[field]}
            lang={field === 'nameAm' ? 'am' : 'en'}
            onChange={(event) => setValues({ ...values, [field]: event.target.value })}
            {...errorProps(id, field, errors)}
          />
          <FieldError formId={id} error={errors[field]} />
        </div>
      ))}
      <button type="button" className="button" onClick={handleCreate} disabled={pending}>
        {t('admin.editor.createDestination')}
      </button>
    </fieldset>
  );
}

/**
 * @param {{ formId: string, rows: object[], destinations: object[], errors: object,
 *           onChange: (rows: object[]) => void, onDestinationCreated: (d: object) => void }} props
 */
export function DestinationRows({
  formId,
  rows,
  destinations,
  errors,
  onChange,
  onDestinationCreated,
}) {
  const { t, i18n } = useTranslation();

  const update = (index, patch) =>
    onChange(rows.map((row, i) => (i === index ? { ...row, ...patch } : row)));

  function handleCreated(destination) {
    onDestinationCreated(destination);
    // Put the new destination in the first empty row, or in a new row.
    const empty = rows.findIndex((row) => row.destinationId === '');
    const row = { ...emptyDestinationRow(), destinationId: String(destination.id) };
    onChange(
      empty >= 0 ? rows.map((r, i) => (i === empty ? { ...r, ...row } : r)) : [...rows, row],
    );
  }

  return (
    <fieldset className="form__section">
      <legend>{t('admin.editor.sections.destinations')}</legend>
      <FieldError formId={formId} error={errors.servedDestinations} />
      {rows.map((row, index) => {
        const path = `servedDestinations.${index}`;
        const rowId = `${formId}-destination-${index}`;
        return (
          <div className="destination-row" key={index}>
            <div className="field">
              <label htmlFor={`${rowId}-id`}>
                {t('fields.destination')} {index + 1}
              </label>
              <select
                id={`${rowId}-id`}
                value={row.destinationId}
                onChange={(event) => update(index, { destinationId: event.target.value })}
                {...errorProps(formId, `${path}.destinationId`, errors)}
              >
                <option value="">{t('admin.editor.chooseDestination')}</option>
                {destinations.map((destination) => (
                  <option key={destination.id} value={destination.id}>
                    {localized(destination, i18n.language)}
                  </option>
                ))}
              </select>
              <FieldError formId={formId} error={errors[`${path}.destinationId`]} />
            </div>
            {['boardingNoteEn', 'boardingNoteAm'].map((field) => (
              <div className="field" key={field}>
                <label htmlFor={`${rowId}-${field}`}>{t(`fields.${field}`)}</label>
                <input
                  id={`${rowId}-${field}`}
                  value={row[field]}
                  lang={field === 'boardingNoteAm' ? 'am' : 'en'}
                  onChange={(event) => update(index, { [field]: event.target.value })}
                  {...errorProps(formId, `${path}.${field}`, errors)}
                />
                <FieldError formId={formId} error={errors[`${path}.${field}`]} />
              </div>
            ))}
            {rows.length > 1 ? (
              <button
                type="button"
                className="button"
                onClick={() => onChange(rows.filter((_, i) => i !== index))}
              >
                {t('admin.editor.removeDestination')}
              </button>
            ) : null}
          </div>
        );
      })}
      <button
        type="button"
        className="button"
        onClick={() => onChange([...rows, emptyDestinationRow()])}
      >
        {t('admin.editor.addDestination')}
      </button>
      <NewDestination formId={formId} onCreated={handleCreated} />
    </fieldset>
  );
}
