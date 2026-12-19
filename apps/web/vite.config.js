import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Same-origin API calls in development: the browser calls /api/..., Vite forwards to Express.
    // Staging uses the same /api path through the host's rewrite rule (T-2.6), so cookies stay first-party.
    proxy: {
      '/api': 'http://localhost:4000',
    },
  },
  build: {
    // NFR-5.1: initial code + styles <= 500 KB compressed. The first page loads only index-*.js and
    // index-*.css (about 160 KB gzip in Sprint 1). The map engine (Leaflet + MapLibre, about 300 KB
    // gzip, 1.1 MB raw) is a lazy chunk loaded after the page is usable, and the admin pages are lazy
    // routes. The limit below is in raw kB and only silences the warning for that map chunk; check
    // the gzip column of the build output when adding dependencies.
    chunkSizeWarningLimit: 1200,
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.js'],
    include: ['src/**/*.test.{js,jsx}'],
    css: false,
    // The first test of a file also pays for loading its modules (and lazy routes); slow or busy
    // machines need more than the 5 s default.
    testTimeout: 20_000,
  },
});
