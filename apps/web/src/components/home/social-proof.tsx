import Image from 'next/image';
import { ChevronDown, Star } from 'lucide-react';
import { getFormatter, getLocale, getTranslations } from 'next-intl/server';
import { cn } from '@/lib/cn';
import type { Locale } from '@/i18n/routing';
import {
  FINISHED_WORKS,
  GOOGLE_PROFILE,
  GOOGLE_REVIEWS,
  type FinishedWork,
} from '@/content/social-proof';

const REVIEW_PLACES = 3;
const LEAD_WORKS = 5;

/** Finished installations and Google reviews (content/social-proof.ts). */
export async function SocialProof() {
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations('home.proof');
  const format = await getFormatter();
  const { url, rating, count } = GOOGLE_PROFILE;
  const reviews = GOOGLE_REVIEWS.slice(0, REVIEW_PLACES);

  return (
    <section className="section-gap border-b border-border">
      <div className="container-content">
        <h2>{t('title')}</h2>
        <p className="mt-3 text-steel">{t('lead')}</p>

        <ul className="mt-6 grid grid-cols-2 gap-x-3 gap-y-6 md:mt-8 md:gap-x-4 lg:grid-cols-4 lg:grid-rows-2">
          {FINISHED_WORKS.slice(0, LEAD_WORKS).map((w, i) => (
            <li key={w.src} className={cn(i === 0 && 'col-span-2 lg:row-span-2')}>
              <Work
                work={w}
                locale={locale}
                sizes={
                  i === 0 ? '(min-width: 1024px) 50vw, 100vw' : '(min-width: 1024px) 25vw, 50vw'
                }
                frame={i === 0 ? 'aspect-[4/3] lg:aspect-auto lg:flex-1' : 'aspect-[4/3]'}
              />
            </li>
          ))}
        </ul>
        {FINISHED_WORKS.length > LEAD_WORKS ? (
          <details className="group mt-6 md:mt-8">
            <summary className="mx-auto flex h-12 w-fit cursor-pointer list-none items-center gap-2 rounded border border-border-strong bg-paper px-5 font-semibold press-box [&::-webkit-details-marker]:hidden">
              <span className="group-open:hidden">
                {t('more', { count: FINISHED_WORKS.length - LEAD_WORKS })}
              </span>
              <span className="hidden group-open:inline">{t('less')}</span>
              <ChevronDown
                className="size-5 transition-transform group-open:rotate-180"
                aria-hidden="true"
                strokeWidth={1.5}
              />
            </summary>
            <ul className="mt-6 grid grid-cols-2 gap-x-3 gap-y-6 md:mt-8 md:grid-cols-3 md:gap-x-4">
              {FINISHED_WORKS.slice(LEAD_WORKS).map((w) => (
                <li key={w.src}>
                  <Work
                    work={w}
                    locale={locale}
                    sizes="(min-width: 768px) 33vw, 50vw"
                    frame="aspect-square"
                  />
                </li>
              ))}
            </ul>
          </details>
        ) : null}

        <div className="mt-10 flex flex-wrap items-center justify-between gap-x-10 gap-y-4 md:mt-14">
          <h3 className="text-xl md:text-2xl">{t('google')}</h3>
          <div className="flex items-center gap-3">
            <GoogleMark className="size-8 shrink-0" />
            {rating !== null && count !== null && url ? (
              <a href={url} target="_blank" rel="noopener" className="group no-underline">
                <span className="flex items-center gap-2">
                  <span className="font-display text-2xl font-semibold leading-none">
                    {format.number(rating, { minimumFractionDigits: 1, maximumFractionDigits: 1 })}
                  </span>
                  <Stars value={Math.round(rating)} label={t('stars', { value: rating })} />
                </span>
                <span className="mt-1 block text-sm text-steel transition-colors group-hover:text-frost-strong">
                  {t('count', { count })}
                </span>
              </a>
            ) : null}
          </div>
        </div>

        <ul className="mt-4 grid gap-4 md:mt-6 md:grid-cols-3">
          {reviews.length > 0
            ? reviews.map((r) => (
                <li
                  key={`${r.author}-${r.date}`}
                  className="flex flex-col rounded border border-border bg-paper p-5 md:p-6"
                >
                  <Stars value={r.rating} label={t('stars', { value: r.rating })} />
                  <blockquote lang={r.lang} className="mt-4 line-clamp-6">
                    {r.text}
                  </blockquote>
                  <p className="mt-auto flex items-baseline justify-between gap-3 pt-5">
                    <span className="font-semibold">{r.author}</span>
                    <time dateTime={r.date} className="text-sm text-steel">
                      {format.dateTime(new Date(r.date), { month: 'long', year: 'numeric' })}
                    </time>
                  </p>
                </li>
              ))
            : Array.from({ length: REVIEW_PLACES }, (_, i) => (
                <li
                  key={i}
                  className={cn(
                    'flex min-h-44 flex-col justify-between rounded border border-dashed border-border-strong p-5 text-steel md:p-6',
                    i > 0 && 'hidden md:flex',
                  )}
                >
                  <Stars value={0} />
                  <p>{t('reviewPlace')}</p>
                </li>
              ))}
        </ul>
      </div>
    </section>
  );
}

function Work({
  work,
  locale,
  sizes,
  frame,
}: {
  work: FinishedWork;
  locale: Locale;
  sizes: string;
  frame: string;
}) {
  return (
    <figure className="flex h-full flex-col">
      <div className={cn('relative overflow-hidden rounded bg-surface', frame)}>
        <Image
          src={work.src}
          alt={work.title[locale]}
          fill
          sizes={sizes}
          className="object-cover"
          style={work.position ? { objectPosition: work.position } : undefined}
        />
      </div>
      <figcaption className="mt-3">
        <span className="block font-semibold leading-snug">{work.title[locale]}</span>
        <span className="mt-1 block text-sm text-steel">{work.text[locale]}</span>
      </figcaption>
    </figure>
  );
}

function Stars({ value, label }: { value: number; label?: string }) {
  return (
    <span
      className="flex gap-0.5"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={cn(
            'size-5',
            n <= value ? 'fill-[#fbbc04] text-[#fbbc04]' : 'fill-border text-border',
          )}
          strokeWidth={1.5}
        />
      ))}
    </span>
  );
}

function GoogleMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} role="img" aria-label="Google">
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
    </svg>
  );
}
