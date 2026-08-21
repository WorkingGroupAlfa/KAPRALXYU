import { Megaphone } from 'lucide-react';
import type { AppLocale } from '@karpan/shared';
import { listBanners, type BannerPlacement } from '@/lib/content/banners';
import { cn } from '@/lib/cn';

/**
 * Admin-managed banners (Obsah → Bannery) for a placement. Renders nothing when none is active in
 * the current date window — no empty frames on the page. Plain links: external CTAs open in a new
 * tab with rel=noopener.
 */
export async function Banners({
  placement,
  locale,
  className,
}: {
  placement: BannerPlacement;
  locale: AppLocale;
  className?: string;
}) {
  const now = Date.now();
  const banners = (await listBanners(placement, locale)).filter(
    (b) =>
      (!b.startsAt || Date.parse(b.startsAt) <= now) && (!b.endsAt || Date.parse(b.endsAt) >= now),
  );
  if (banners.length === 0) return null;
  return (
    <div className={cn('flex flex-col gap-3', className)}>
      {banners.map((b) => {
        const external = b.ctaHref?.startsWith('http') ?? false;
        return (
          <section
            key={b.id}
            aria-label={b.title}
            data-banner={b.key}
            className="flex flex-col gap-2 rounded border border-border bg-surface px-4 py-3 text-sm md:flex-row md:items-center md:gap-4"
          >
            <Megaphone
              className="size-4 shrink-0 text-frost"
              aria-hidden="true"
              strokeWidth={1.5}
            />
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-ink">{b.title}</p>
              {b.body ? <p className="mt-0.5 text-steel">{b.body}</p> : null}
            </div>
            {b.ctaHref && b.ctaLabel ? (
              <a
                href={b.ctaHref}
                className="inline-flex min-h-9 shrink-0 items-center rounded border border-border-strong px-3 font-semibold no-underline hover:bg-paper"
                {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              >
                {b.ctaLabel}
              </a>
            ) : null}
          </section>
        );
      })}
    </div>
  );
}
