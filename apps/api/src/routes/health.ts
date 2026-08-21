import { Router } from 'express';
import { prisma } from '@karpan/db';

export const healthRouter: Router = Router();

/** Liveness: process is up. */
healthRouter.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'karpan-api', time: new Date().toISOString() });
});

/** Readiness: database reachable. */
healthRouter.get('/ready', async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: 'ready' });
  } catch {
    res.status(503).json({ status: 'degraded', database: 'unreachable' });
  }
});
