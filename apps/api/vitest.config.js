import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['test/**/*.test.js'],
    env: { NODE_ENV: 'test', LOG_LEVEL: 'silent' },
    // Integration tests share one database when DATABASE_URL is set (CI): run files one at a time.
    fileParallelism: false,
    testTimeout: 20_000,
    hookTimeout: 30_000,
  },
});
