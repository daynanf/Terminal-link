/**
 * SearchBar (boundary class): text box + grouped suggestions (FR5, US-04 AC1). Logic lives in
 * searchController.js; this component only handles typing, the keyboard and the ARIA combobox
 * pattern (aria-expanded, aria-controls, aria-activedescendant), so screen readers announce it.
 *
 * Suggestions are computed on the device, SEARCH_DEBOUNCE_MS after the last key (NFR-5.3: shown
 * within 300 ms). Enter with no suggestion selected submits the text, which gives FR7's answer.
 */
import { useEffect, useId, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { SEARCH_DEBOUNCE_MS } from '@terminallink/shared';
import { localized } from '../../lib/localized.js';
import { suggest } from './searchController.js';

/** Consecutive suggestions of one group -> [{ group, items: [{ suggestion, position }] }]. */
function groupSuggestions(suggestions) {
  const groups = [];
  suggestions.forEach((suggestion, position) => {
    const last = groups.at(-1);
    if (last?.group === suggestion.group) last.items.push({ suggestion, position });
    else groups.push({ group: suggestion.group, items: [{ suggestion, position }] });
  });
  return groups;
}

/**
 * @param {{ index: object | null, onSelect: (suggestion: object) => void,
 *           onSubmitText: (text: string) => void, onClear?: () => void,
 *           inputRef?: React.Ref<HTMLInputElement> }} props
 */
export function SearchBar({ index, onSelect, onSubmitText, onClear, inputRef }) {
  const { t, i18n } = useTranslation();
  const id = useId();
  const listboxId = `${id}-listbox`;
  const [text, setText] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);

  useEffect(() => {
    if (!index) return undefined;
    const timer = setTimeout(() => {
      setSuggestions(suggest(index, text));
      setActive(-1);
    }, SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [index, text]);

  const groups = useMemo(() => groupSuggestions(suggestions), [suggestions]);
  const expanded = open && suggestions.length > 0;
  const optionId = (position) => `${id}-option-${position}`;

  function choose(suggestion) {
    setText(localized(suggestion, i18n.language));
    setOpen(false);
    setActive(-1);
    onSelect(suggestion);
  }

  function handleKeyDown(event) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      if (suggestions.length === 0) return;
      event.preventDefault();
      const step = event.key === 'ArrowDown' ? 1 : -1;
      setOpen(true);
      setActive((current) => (current + step + suggestions.length) % suggestions.length);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      if (expanded && active >= 0) choose(suggestions[active]);
      else if (text.trim()) {
        setOpen(false);
        onSubmitText(text.trim());
      }
    } else if (event.key === 'Escape') {
      if (expanded) setOpen(false);
      else clear();
    }
  }

  function clear() {
    setText('');
    setSuggestions([]);
    setOpen(false);
    setActive(-1);
    onClear?.();
  }

  return (
    <div className="search">
      <label htmlFor={`${id}-input`} className="visually-hidden">
        {t('search.label')}
      </label>
      <div className="search__box">
        <input
          id={`${id}-input`}
          ref={inputRef}
          type="search"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={expanded}
          aria-controls={listboxId}
          aria-activedescendant={expanded && active >= 0 ? optionId(active) : undefined}
          autoComplete="off"
          enterKeyHint="search"
          placeholder={t('search.placeholder')}
          value={text}
          disabled={!index}
          onChange={(event) => {
            setText(event.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          onKeyDown={handleKeyDown}
        />
        {text ? (
          <button type="button" className="search__clear" onClick={clear}>
            <span aria-hidden="true">✕</span>
            <span className="visually-hidden">{t('search.clear')}</span>
          </button>
        ) : null}
      </div>
      <div id={listboxId} role="listbox" className="search__suggestions" hidden={!expanded}>
        {groups.map(({ group, items }) => (
          <div key={group} role="group" aria-labelledby={`${id}-${group}`}>
            <div id={`${id}-${group}`} className="search__group" role="presentation">
              {t(`search.groups.${group}`)}
            </div>
            {items.map(({ suggestion, position }) => (
              <div
                key={`${suggestion.kind}-${suggestion.id}`}
                id={optionId(position)}
                role="option"
                aria-selected={position === active}
                className="search__option"
                // mousedown would blur the input and close the list before the click lands
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => choose(suggestion)}
              >
                {localized(suggestion, i18n.language)}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
