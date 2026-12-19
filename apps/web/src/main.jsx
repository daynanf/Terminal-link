import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// NFR-2.4: ship the Ethiopic font so Amharic text renders the same on every phone.
import '@fontsource/noto-sans-ethiopic/ethiopic-400.css';
import '@fontsource/noto-sans-ethiopic/ethiopic-700.css';
import './i18n/index.js';
import './styles/global.css';
import { App } from './app/App.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
