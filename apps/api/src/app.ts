import express, { type Express, type NextFunction, type Request, type Response } from 'express';
import { env } from './env.js';
import { rateLimit } from './lib/rate-limit.js';
import { requestLogger } from './lib/request-logger.js';
import { healthRouter } from './routes/health.js';
import { internalRouter } from './routes/internal.js';
import { webhooksRouter } from './routes/webhooks.js';

export function createApp(): Express {
  const app = express();

  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(requestLogger);

  // Minimal CORS for the web app origin(s); no wildcard.
  app.use((req, res, next) => {
    const origin = req.headers.origin;
    if (origin && env.API_CORS_ORIGINS.includes(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
      res.setHeader(
        'Access-Control-Allow-Headers',
        'Content-Type, Authorization, x-internal-token',
      );
    }
    if (req.method === 'OPTIONS') {
      res.sendStatus(204);
      return;
    }
    next();
  });

  // Webhooks need the raw body for signature verification; mount before JSON parsing.
  app.use(
    '/api/webhooks',
    rateLimit({ limit: 300, windowMs: 60_000, keyPrefix: 'webhooks' }),
    express.raw({ type: '*/*', limit: '1mb' }),
    webhooksRouter,
  );

  app.use(express.json({ limit: '1mb' }));
  app.use(healthRouter);
  app.use(
    '/internal',
    rateLimit({ limit: 600, windowMs: 60_000, keyPrefix: 'internal' }),
    internalRouter,
  );

  app.use((_req, res) => {
    res.status(404).json({ error: 'NOT_FOUND' });
  });

  app.use((err: unknown, req: Request, res: Response, _next: NextFunction) => {
    req.log.error({ err }, 'unhandled error');
    res.status(500).json({ error: 'INTERNAL' });
  });

  return app;
}
