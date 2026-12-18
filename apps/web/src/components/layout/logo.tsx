import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/cn';

/**
 * Emblem and two-line name, drawn as outlines (public/brand/logo.svg), so no font file is needed.
 * Other versions for print and social profiles are next to it: with the tagline, for dark
 * backgrounds, the wide one with the ridge, and the emblem alone.
 */
export function Logo({ className, siteName }: { className?: string; siteName: string }) {
  return (
    <Link href="/" className={cn('inline-flex no-underline', className)} aria-label={siteName}>
      {/* eslint-disable-next-line @next/next/no-img-element -- static SVG, nothing to optimise */}
      <img
        src="/brand/logo.svg"
        alt=""
        width={152}
        height={48}
        className="h-11 w-auto max-w-none md:h-[52px]"
      />
    </Link>
  );
}
