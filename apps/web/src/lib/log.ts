import 'server-only';

/**
 * Structured server-side logger for the web app (Server Actions, route handlers, error reports).
 * JSON lines in production (one object per line — ingestible by any log shipper), readable lines in
 * development. No dependency: pino stays in apps/api where request logging lives.
 */
type Level = 'debug' | 'info' | 'warn' | 'error';
const ORDER: Record<Level, number> = { debug: 10, info: 20, warn: 30, error: 40 };
const MIN: Level =
  (process.env.LOG_LEVEL as Level | undefined) ??
  (process.env.NODE_ENV === 'production' ? 'info' : 'debug');

function serializeError(err: unknown): Record<string, unknown> {
  if (err instanceof Error) return { name: err.name, message: err.message, stack: err.stack };
  return { value: String(err) };
}

function write(level: Level, msg: string, ctx?: Record<string, unknown>): void {
  if (ORDER[level] < ORDER[MIN]) return;
  const payload: Record<string, unknown> = {
    level,
    time: new Date().toISOString(),
    service: 'karpan-web',
    msg,
    ...ctx,
  };
  if (ctx?.err !== undefined) payload.err = serializeError(ctx.err);
  const line =
    process.env.NODE_ENV === 'production'
      ? JSON.stringify(payload)
      : `[web] ${level.toUpperCase()} ${msg} ${ctx ? JSON.stringify({ ...ctx, err: ctx.err ? serializeError(ctx.err) : undefined }) : ''}`;
  if (level === 'error') console.error(line);
  else if (level === 'warn') console.warn(line);
  else console.log(line);
}

export const log = {
  debug: (msg: string, ctx?: Record<string, unknown>) => write('debug', msg, ctx),
  info: (msg: string, ctx?: Record<string, unknown>) => write('info', msg, ctx),
  warn: (msg: string, ctx?: Record<string, unknown>) => write('warn', msg, ctx),
  error: (msg: string, ctx?: Record<string, unknown>) => write('error', msg, ctx),
};
