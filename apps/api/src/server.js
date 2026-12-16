import { createApp } from './app.js';
import { config } from './config/env.js';
import { closePool } from './db/pool.js';
import { logger } from './lib/logger.js';

const app = createApp();
const server = app.listen(config.port, () => {
  logger.info(`TerminalLink API listening on http://localhost:${config.port} (${config.env})`);
});

async function shutdown(signal) {
  logger.info(`${signal} received, shutting down`);
  server.close(async () => {
    await closePool();
    process.exit(0);
  });
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
