import 'server-only';

/**
 * Absolute API origin without a trailing slash.
 *
 * Render Blueprints cannot interpolate `https://` with another service's
 * hostname. The Blueprint therefore injects API_EXTERNAL_HOSTNAME and the app
 * turns it into a public origin. Free Render web services cannot receive
 * private-network traffic, so the public hostname is required on the free plan.
 */
export function apiBaseUrl(): string {
  const configured = process.env.API_INTERNAL_URL ?? process.env.NEXT_PUBLIC_API_URL;
  const renderOrigin = process.env.API_EXTERNAL_HOSTNAME
    ? `https://${process.env.API_EXTERNAL_HOSTNAME}`
    : undefined;

  return (configured ?? renderOrigin ?? 'http://localhost:4000').replace(/\/$/, '');
}
