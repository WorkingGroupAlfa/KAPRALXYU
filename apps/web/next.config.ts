import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

// Load the repo-root .env for local development (Next only reads its own directory).
const rootEnv = resolve(process.cwd(), '../../.env');
if (existsSync(rootEnv)) {
  process.loadEnvFile(rootEnv);
}

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

const mediaBase = process.env.NEXT_PUBLIC_MEDIA_BASE_URL;
const mediaUrl = mediaBase ? new URL(mediaBase) : undefined;

// Prisma's query compiler (engineType = "client") loads this WASM at runtime.
const prismaClientFiles =
  '../../node_modules/.pnpm/@prisma+client@*/node_modules/.prisma/client/**';
// Without DATABASE_URL the functions carry an in-process PostgreSQL (PGlite) and its data; it loads
// its WASM/data files from node_modules at runtime. See packages/db/src.
const pgliteFiles = [
  './demo-db.tar.gz',
  '../../node_modules/.pnpm/@electric-sql+pglite@*/node_modules/@electric-sql/pglite/dist/**',
];
const hasDatabase = Boolean(process.env.DATABASE_URL);

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Keep the database drivers (and the db package that picks one) out of the server bundle.
  serverExternalPackages: [
    '@karpan/db',
    '@electric-sql/pglite',
    'pglite-prisma-adapter',
    '@prisma/adapter-pg',
    'pg',
  ],
  outputFileTracingRoot: resolve(process.cwd(), '../..'),
  outputFileTracingIncludes: {
    '/**': hasDatabase ? [prismaClientFiles] : [prismaClientFiles, ...pgliteFiles],
  },
  outputFileTracingExcludes: hasDatabase ? { '/**': pgliteFiles } : {},
  poweredByHeader: false,
  typescript: { ignoreBuildErrors: false },
  eslint: { ignoreDuringBuilds: true },
  images: {
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [390, 640, 768, 1024, 1280, 1536],
    imageSizes: [48, 96, 160, 256, 384],
    remotePatterns: mediaUrl
      ? [
          {
            protocol: mediaUrl.protocol.replace(':', '') as 'http' | 'https',
            hostname: mediaUrl.hostname,
            port: mediaUrl.port,
            pathname: `${mediaUrl.pathname.replace(/\/$/, '')}/**`,
          },
        ]
      : [],
  },
  // German was removed from the site: old /de URLs go to the Slovak home page.
  async redirects() {
    return [
      { source: '/de', destination: '/', permanent: true },
      { source: '/de/:path*', destination: '/', permanent: true },
      // Ventilation is no longer offered.
      { source: '/vetranie-a-rekuperacia', destination: '/katalog', permanent: false },
      {
        source: '/en/ventilation-and-heat-recovery',
        destination: '/en/catalogue',
        permanent: false,
      },
      {
        source: '/uk/ventylyatsiya-ta-rekuperatsiya',
        destination: '/uk/katalog',
        permanent: false,
      },
    ];
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          // HSTS is inert over plain http (dev) and enforced once the site is served over TLS.
          { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
          { key: 'X-DNS-Prefetch-Control', value: 'on' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
    ];
  },
};

export default withNextIntl(nextConfig);
