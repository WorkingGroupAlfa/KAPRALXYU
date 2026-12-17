import { unstable_cache as nextUnstableCache } from 'next/cache';

/**
 * DEMO BUILD: every deployment embeds a freshly seeded database snapshot, but Vercel's Data Cache
 * survives deployments. Prefixing every cache key with the deployment id makes a new deployment
 * start from an empty cache instead of serving rows from the previous snapshot.
 */
const CACHE_VERSION =
  process.env.VERCEL_DEPLOYMENT_ID ?? process.env.VERCEL_URL ?? process.env.NODE_ENV ?? 'local';

export const unstable_cache: typeof nextUnstableCache = (fn, keyParts, options) =>
  nextUnstableCache(fn, [CACHE_VERSION, ...(keyParts ?? [])], options);
