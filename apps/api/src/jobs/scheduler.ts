import { logger } from '../lib/logger.js';
import { purgeExpiredCarts, releaseExpiredReservations } from '../services/orders.js';
import { notifyBackInStock } from './back-in-stock.js';

/**
 * In-process scheduler (no external cron dependency). Jobs are idempotent and cheap, so a
 * fixed interval is enough; a missed tick is caught up by the next one.
 */
interface Job {
  name: string;
  everyMs: number;
  run: () => Promise<number>;
}

const jobs: Job[] = [
  { name: 'release-reservations', everyMs: 60_000, run: () => releaseExpiredReservations() },
  { name: 'purge-expired-carts', everyMs: 6 * 60 * 60_000, run: () => purgeExpiredCarts() },
  { name: 'back-in-stock', everyMs: 10 * 60_000, run: () => notifyBackInStock() },
];

export function startScheduler(): () => void {
  const timers = jobs.map((job) => {
    const tick = async () => {
      try {
        const count = await job.run();
        if (count > 0) logger.info({ job: job.name, count }, 'job run');
      } catch (err) {
        logger.error({ err, job: job.name }, 'job failed');
      }
    };
    const timer = setInterval(tick, job.everyMs);
    timer.unref();
    void tick();
    return timer;
  });
  return () => timers.forEach((t) => clearInterval(t));
}
