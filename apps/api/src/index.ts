import { createApp } from './app.js';
import { env } from './env.js';
import { startScheduler } from './jobs/scheduler.js';
import { logger } from './lib/logger.js';

const app = createApp();
const stopScheduler = startScheduler();

const server = app.listen(env.API_PORT, () => {
  logger.info({ port: env.API_PORT, env: env.NODE_ENV }, 'karpan-api listening');
});

function shutdown(signal: string): void {
  logger.info({ signal }, 'shutting down');
  stopScheduler();
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(1), 10_000).unref();
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
