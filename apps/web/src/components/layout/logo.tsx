import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/cn';

/**
 * Wordmark: Archivo, wide, with a small temperature-axis tick under the name.
 * The tick is the only decorative use of the signature element and it is what makes
 * the mark ours rather than a generic bold word.
 */
export function Logo({ className, siteName }: { className?: string; siteName: string }) {
  return (
    <Link
      href="/"
      className={cn('inline-flex flex-col gap-1 no-underline', className)}
      aria-label={siteName}
    >
      <span
        className="font-display text-lg font-bold leading-none tracking-tight text-ink sm:text-2xl"
        style={{ fontStretch: '112%' }}
      >
        {siteName}
      </span>
      <span className="temp-axis block h-0.5 w-full rounded-none" aria-hidden="true" />
    </Link>
  );
}
