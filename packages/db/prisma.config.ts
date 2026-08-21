import { defineConfig } from 'prisma/config';

/**
 * Prisma CLI configuration. Note: with a config file present the CLI does not load .env
 * on its own — package scripts wrap the CLI in scripts/with-env.mjs (repo-root .env).
 */
export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'node ../../scripts/with-env.mjs tsx prisma/seed/index.ts',
  },
});
