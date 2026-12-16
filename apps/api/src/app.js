/**
 * Builds the Express application WITHOUT starting it, so tests can use it with supertest.
 */
import express from 'express';
import helmet from 'helmet';
import compression from 'compression';
import { pinoHttp } from 'pino-http';
import { logger } from './lib/logger.js';
import { createApiRouter } from './routes.js';
import { errorHandler } from './middleware/errorHandler.js';
import { notFoundHandler } from './middleware/notFound.js';

export function createApp() {
  const app = express();

  // Behind the hosting provider's HTTPS proxy in staging/production (NFR-10.1).
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  app.use(helmet());
  app.use(compression()); // keeps the directory JSON small on 3G (NFR-5.1)
  app.use(express.json({ limit: '100kb' }));
  // Log method, path and status only: query strings and bodies may contain personal data (NFR-6.7).
  app.use(
    pinoHttp({
      logger,
      serializers: {
        req: (req) => ({ method: req.method, path: req.url?.split('?')[0] }),
        res: (res) => ({ statusCode: res.statusCode }),
      },
    }),
  );

  // TODO(T-1.4): add express-session + connect-pg-simple here (cookie: httpOnly, sameSite 'lax',
  // secure in production, rolling, maxAge = ADMIN_SESSION_IDLE_MINUTES).

  app.use('/api/v1', createApiRouter());

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
