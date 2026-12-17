/** Media helpers: object URLs and "is this a real uploaded file or a seed placeholder". */
import type { AppLocale } from '@karpan/shared';
const base = (
  process.env.NEXT_PUBLIC_MEDIA_BASE_URL ?? 'http://localhost:9000/terra-media'
).replace(/\/$/, '');

export interface MediaLike {
  storageKey: string;
  sizeBytes: number;
  width?: number | null;
  height?: number | null;
  blurDataUrl?: string | null;
  altSk?: string | null;
  altEn?: string | null;
  altDe?: string | null;
  altUk?: string | null;
}

/**
 * Object URL for a media row. Keys starting with "/" are files bundled in apps/web/public
 * (catalogue photos); an optional "#suffix" only keeps several media rows on one file unique.
 */
export function mediaUrl(storageKey: string): string {
  if (storageKey.startsWith('/')) return storageKey.split('#')[0]!;
  return `${base}/${storageKey}`;
}

/** Seed rows have sizeBytes = 0 until the asset is uploaded; the UI then draws a schematic placeholder. */
export function mediaHasFile(media: Pick<MediaLike, 'sizeBytes'>): boolean {
  return media.sizeBytes > 0;
}

export function mediaAlt(media: MediaLike, locale: AppLocale): string {
  const byLocale = {
    sk: media.altSk,
    en: media.altEn,
    de: media.altDe,
    uk: media.altUk,
  } as const;
  return byLocale[locale] ?? media.altSk ?? '';
}
