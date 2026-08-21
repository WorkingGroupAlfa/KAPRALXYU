import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { z } from 'zod';

/**
 * Loads the first existing .env (app-local, then repo root) using Node's built-in loader,
 * then validates once at boot. A missing required variable fails fast with a readable
 * message instead of surfacing as an obscure runtime error later.
 */
for (const candidate of ['.env', '../../.env']) {
  const file = resolve(process.cwd(), candidate);
  if (existsSync(file)) {
    process.loadEnvFile(file);
    break;
  }
}

const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    // Render injects PORT. API_PORT remains supported for local development and other hosts.
    PORT: z.coerce.number().int().positive().optional(),
    API_PORT: z.coerce.number().int().positive().optional(),
    API_CORS_ORIGINS: z.string().optional(),
    // Public Render hostname of the web service, injected by render.yaml without a scheme.
    WEB_EXTERNAL_HOSTNAME: z.string().min(1).optional(),
    LOG_LEVEL: z.enum(['trace', 'debug', 'info', 'warn', 'error', 'fatal']).default('info'),
    DATABASE_URL: z.string().min(1),
    INTERNAL_API_TOKEN: z.string().min(16),
    RESERVATION_TTL_MINUTES: z.coerce.number().int().positive().default(30),
    NEXT_PUBLIC_SITE_URL: z.string().url().optional(),
    // Payments
    STRIPE_SECRET_KEY: z.string().optional(),
    STRIPE_WEBHOOK_SECRET: z.string().optional(),
    COMGATE_MERCHANT_ID: z.string().optional(),
    COMGATE_SECRET: z.string().optional(),
    COMGATE_TEST_MODE: z.string().default('true'),
    BANK_IBAN: z.string().optional(),
    BANK_BIC: z.string().optional(),
    BANK_ACCOUNT_HOLDER: z.string().optional(),
    BANK_TRANSFER_DUE_DAYS: z.coerce.number().int().positive().default(5),
    COD_FEE_CENTS: z.coerce.number().int().nonnegative().default(290),
    COD_MAX_TOTAL_CENTS: z.coerce.number().int().positive().default(200_000),
    // Mail
    SMTP_HOST: z.string().optional(),
    SMTP_PORT: z.coerce.number().int().positive().default(587),
    SMTP_SECURE: z.string().default('false'),
    SMTP_USER: z.string().optional(),
    SMTP_PASSWORD: z.string().optional(),
    MAIL_FROM: z.string().optional(),
    MAIL_ORDERS_TO: z.string().optional(),
  })
  .transform((value) => {
    const renderWebOrigin = value.WEB_EXTERNAL_HOSTNAME
      ? `https://${value.WEB_EXTERNAL_HOSTNAME}`
      : undefined;
    const siteUrl = value.NEXT_PUBLIC_SITE_URL ?? renderWebOrigin ?? 'http://localhost:3000';
    const corsOrigins = (value.API_CORS_ORIGINS ?? siteUrl)
      .split(',')
      .map((origin) => origin.trim().replace(/\/$/, ''))
      .filter(Boolean);

    return {
      ...value,
      API_PORT: value.API_PORT ?? value.PORT ?? 4000,
      API_CORS_ORIGINS: corsOrigins,
      NEXT_PUBLIC_SITE_URL: siteUrl.replace(/\/$/, ''),
    };
  });

export type Env = z.infer<typeof envSchema>;

export function loadEnv(): Env {
  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    const issues = parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('\n');
    throw new Error(`Invalid environment:\n${issues}`);
  }
  return parsed.data;
}

export const env: Env = loadEnv();
