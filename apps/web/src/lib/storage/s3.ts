import 'server-only';
import { createHmac, createHash } from 'node:crypto';
import { siteUrl } from '@/lib/site';

/**
 * Minimal S3-compatible client (AWS SigV4) for MinIO / S3 without an SDK dependency:
 * presigned PUT URLs for browser uploads and server-side DELETE. Path-style addressing when
 * S3_FORCE_PATH_STYLE=true (MinIO). Verified against the SigV4 spec; test with MinIO before prod.
 */

interface S3Config {
  endpoint: string;
  region: string;
  bucket: string;
  accessKeyId: string;
  secretAccessKey: string;
  forcePathStyle: boolean;
}

export function s3Config(): S3Config | null {
  const {
    S3_ENDPOINT,
    S3_REGION,
    S3_BUCKET,
    S3_ACCESS_KEY_ID,
    S3_SECRET_ACCESS_KEY,
    S3_FORCE_PATH_STYLE,
  } = process.env;
  if (!S3_ENDPOINT || !S3_BUCKET || !S3_ACCESS_KEY_ID || !S3_SECRET_ACCESS_KEY) return null;
  return {
    endpoint: S3_ENDPOINT.replace(/\/$/, ''),
    region: S3_REGION ?? 'us-east-1',
    bucket: S3_BUCKET,
    accessKeyId: S3_ACCESS_KEY_ID,
    secretAccessKey: S3_SECRET_ACCESS_KEY,
    forcePathStyle: (S3_FORCE_PATH_STYLE ?? 'true') === 'true',
  };
}

const encodeRfc3986 = (s: string) =>
  encodeURIComponent(s).replace(
    /[!'()*]/g,
    (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`,
  );
const sha256Hex = (s: string) => createHash('sha256').update(s).digest('hex');
const hmac = (key: Buffer | string, data: string) =>
  createHmac('sha256', key).update(data).digest();

function objectUrl(cfg: S3Config, key: string): { url: URL; host: string; canonicalUri: string } {
  const endpoint = new URL(cfg.endpoint);
  const encodedKey = key.split('/').map(encodeRfc3986).join('/');
  if (cfg.forcePathStyle) {
    const url = new URL(`${endpoint.origin}/${cfg.bucket}/${encodedKey}`);
    return { url, host: endpoint.host, canonicalUri: `/${cfg.bucket}/${encodedKey}` };
  }
  const host = `${cfg.bucket}.${endpoint.host}`;
  const url = new URL(`${endpoint.protocol}//${host}/${encodedKey}`);
  return { url, host, canonicalUri: `/${encodedKey}` };
}

/** Presigned URL (query auth) valid for `expiresSeconds`; the browser PUTs the file straight to storage. */
export function presignPut(
  key: string,
  contentType: string,
  expiresSeconds = 600,
  now = new Date(),
): { url: string; headers: Record<string, string> } | null {
  const cfg = s3Config();
  if (!cfg) return null;
  const { url, host, canonicalUri } = objectUrl(cfg, key);
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, '');
  const dateStamp = amzDate.slice(0, 8);
  const scope = `${dateStamp}/${cfg.region}/s3/aws4_request`;
  const query = new URLSearchParams({
    'X-Amz-Algorithm': 'AWS4-HMAC-SHA256',
    'X-Amz-Credential': `${cfg.accessKeyId}/${scope}`,
    'X-Amz-Date': amzDate,
    'X-Amz-Expires': String(expiresSeconds),
    'X-Amz-SignedHeaders': 'content-type;host',
  });
  const canonicalQuery = [...query.entries()]
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([k, v]) => `${encodeRfc3986(k)}=${encodeRfc3986(v)}`)
    .join('&');
  const canonicalHeaders = `content-type:${contentType.trim()}\nhost:${host}\n`;
  const canonicalRequest = [
    'PUT',
    canonicalUri,
    canonicalQuery,
    canonicalHeaders,
    'content-type;host',
    'UNSIGNED-PAYLOAD',
  ].join('\n');
  const stringToSign = ['AWS4-HMAC-SHA256', amzDate, scope, sha256Hex(canonicalRequest)].join('\n');
  const kDate = hmac(`AWS4${cfg.secretAccessKey}`, dateStamp);
  const kRegion = hmac(kDate, cfg.region);
  const kService = hmac(kRegion, 's3');
  const kSigning = hmac(kService, 'aws4_request');
  const signature = createHmac('sha256', kSigning).update(stringToSign).digest('hex');
  url.search = `${canonicalQuery}&X-Amz-Signature=${signature}`;
  return { url: url.toString(), headers: { 'Content-Type': contentType } };
}

/** Public URL of an object (served via NEXT_PUBLIC_MEDIA_BASE_URL). */
export function publicMediaUrl(key: string): string {
  const base = (
    process.env.NEXT_PUBLIC_MEDIA_BASE_URL ?? 'http://localhost:9000/terra-media'
  ).replace(/\/$/, '');
  // Files bundled in apps/web/public (catalogue photos) are served by the site itself.
  if (key.startsWith('/')) return `${siteUrl}${key.split('#')[0]}`;
  return `${base}/${key}`;
}
