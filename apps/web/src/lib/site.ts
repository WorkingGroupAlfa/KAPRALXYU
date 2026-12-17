/** Absolute site origin without trailing slash. Falls back to localhost so builds never fail. */
const renderOrigin = process.env.NEXT_PUBLIC_SITE_HOSTNAME
  ? `https://${process.env.NEXT_PUBLIC_SITE_HOSTNAME}`
  : undefined;

export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ??
  renderOrigin ??
  'http://localhost:3000'
).replace(/\/$/, '');

export const siteName = 'Terra Energia';

export const isProduction = process.env.NODE_ENV === 'production';
