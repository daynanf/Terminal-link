/**
 * i18n set-up (FR33, NFR-8.3). Owner: T-2.1 (Fikiretsion Tasew).
 *
 * RULE: no user-visible text in components. Use t('key') and add the key to BOTH en.json and am.json
 * (CI runs `npm run i18n:check`). A third language = one more locale file, no code change.
 *
 * TODO(T-2.1): load the Ethiopic font (Noto Sans Ethiopic, NFR-2.4) in styles/global.css.
 * The visible language toggle and remembering the choice is US-06 (Sprint 2); LANGUAGE_STORAGE_KEY is
 * already reserved for it.
 */
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { Language } from '@terminallink/shared';
import en from './locales/en.json';
import am from './locales/am.json';

export const LANGUAGE_STORAGE_KEY = 'terminallink.language';

/** FR33: stored choice first; on a first visit Amharic if the browser language is Amharic, else English. */
function detectInitialLanguage() {
  try {
    const stored = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (stored === Language.Amharic || stored === Language.English) return stored;
  } catch {
    // localStorage can be blocked (private mode); fall through to the browser language.
  }
  return navigator.language?.toLowerCase().startsWith('am') ? Language.Amharic : Language.English;
}

i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, am: { translation: am } },
  lng: detectInitialLanguage(),
  fallbackLng: Language.English,
  interpolation: { escapeValue: false }, // React already escapes output
});

i18n.on('languageChanged', (lng) => {
  document.documentElement.lang = lng;
});
document.documentElement.lang = i18n.language;

export default i18n;
