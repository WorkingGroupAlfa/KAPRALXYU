import Image from 'next/image';
import { ImageIcon, Star } from 'lucide-react';
import { getFormatter, getLocale, getTranslations } from 'next-intl/server';
import { cn } from '@/lib/cn';
import type { Locale } from '@/i18n/routing';
import { FINISHED_WORKS, GOOGLE_PROFILE, GOOGLE_REVIEWS } from '@/content/social-proof';

const REVIEW_PLACES = 3;
const WORK_PLACES = 5;

/** Google reviews and finished installations (content/social-proof.ts). */
export async function SocialProof() {
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations('home.proof');
  const format = await getFormatter();
  const { url, rating, count } = GOOGLE_PROFILE;
  const reviews = GOOGLE_REVIEWS.slice(0, REVIEW_PLACES);
  const works = FINISHED_WORKS.slice(0, WORK_PLACES);

  return (
    <section className="section-gap border-b border-border">
      <div className="container-content">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
          <div>
            <h2>{t('title')}</h2>
            <p className="mt-3 text-steel">{t('lead')}</p>
          </div>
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
                <span className="mt-1 block text-sm text-steel group-hover:underline">
                  {t('count', { count })}
                </span>
              </a>
            ) : (
              <span className="font-semibold">{t('google')}</span>
            )}
          </div>
        </div>

        <ul className="mt-6 grid gap-4 md:mt-8 md:grid-cols-3">
          {reviews.length > 0
            ? reviews.map((r) => (
                <li
                  key={`${r.author}-${r.date}`}
                  className="flex flex-col rounded border border-border p-5 md:p-6"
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

        <h3 className="mt-10 text-xl md:mt-14 md:text-2xl">{t('worksTitle')}</h3>
        <ul className="mt-4 grid grid-cols-2 gap-3 md:mt-6 md:gap-4 lg:grid-cols-4 lg:grid-rows-2">
          {Array.from({ length: works.length || WORK_PLACES }, (_, i) => {
            const work = works[i];
            return (
              <li
                key={work?.src ?? i}
                className={cn(
                  'relative overflow-hidden rounded bg-surface',
                  i === 0 ? 'col-span-2 aspect-[4/3] lg:row-span-2 lg:aspect-auto' : 'aspect-[4/3]',
                )}
              >
                {work ? (
                  <figure>
                    <Image
                      src={work.src}
                      alt={work.title[locale]}
                      fill
                      sizes={
                        i === 0
                          ? '(min-width: 1024px) 50vw, 100vw'
                          : '(min-width: 1024px) 25vw, 50vw'
                      }
                      className="object-cover"
                    />
                    <figcaption className="absolute inset-x-0 bottom-0 bg-linear-to-t from-ink/80 to-transparent p-3 pt-10 text-sm text-white md:p-4 md:pt-12">
                      <span className="block font-semibold">{work.title[locale]}</span>
                      {work.place}
                    </figcaption>
                  </figure>
                ) : (
                  <div className="flex h-full flex-col items-center justify-center gap-2 p-4 text-center text-sm text-steel">
                    <ImageIcon className="size-6" aria-hidden="true" strokeWidth={1.5} />
                    {t('workPlace')}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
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
