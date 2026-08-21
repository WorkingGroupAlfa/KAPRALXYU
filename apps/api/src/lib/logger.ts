import { pino, type Logger } from 'pino';
import { env } from '../env.js';

export const logger: Logger = pino({
  level: env.LOG_LEVEL,
  base: { service: 'karpan-api' },
});
