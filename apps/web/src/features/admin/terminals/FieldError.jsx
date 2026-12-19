/**
 * A translated field error under an input (US-01 AC2). The message names the field, so it is
 * understandable without seeing the input; the input points to it with aria-describedby.
 */
import { useTranslation } from 'react-i18next';
import { errorId, fieldLabelKey } from './fieldErrors.js';

export function FieldError({ formId, error }) {
  const { t } = useTranslation();
  if (!error) return null;
  return (
    <p id={errorId(formId, error.field)} className="field__error">
      {t(error.messageKey, { field: t(fieldLabelKey(error.field)), ...error.params })}
    </p>
  );
}
