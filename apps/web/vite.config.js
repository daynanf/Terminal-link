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
    // NFR-5.1: initial code + styles <= 500 KB compressed. Check the gzip sizes vite prints after build.
    chunkSizeWarningLimit: 500,
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.js'],
    include: ['src/**/*.test.{js,jsx}'],
    css: false,
  },
});
