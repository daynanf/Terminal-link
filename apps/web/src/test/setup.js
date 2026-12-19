import '@testing-library/jest-dom/vitest';
import { cleanup, configure } from '@testing-library/react';
import { afterEach, vi } from 'vitest';
import i18n from '../i18n/index.js';

// findBy* / waitFor: wait up to 5 s (default 1 s) so a busy machine does not fail a correct test.
configure({ asyncUtilTimeout: 5000 });

// Vitest globals are off, so Testing Library cannot register its own clean-up.
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

// Tests assert English text unless they switch language themselves.
await i18n.changeLanguage('en');
