'use client';

import * as React from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/cn';
import type { ImageDto } from '@/lib/catalog/products';
import { MediaImage } from '@/components/catalog/media-image';

/**
 * Product gallery: main 4:3 viewport (swipe on touch, arrows on desktop) + vertical thumbnails
 * on desktop / dot indicator on mobile. Embla is the only place a carousel is used.
 */
export function Gallery({ images, productName }: { images: ImageDto[]; productName: string }) {
  const t = useTranslations('product.gallery');
  const [emblaRef, embla] = useEmblaCarousel({ loop: images.length > 1, align: 'start' });
  const [selected, setSelected] = React.useState(0);
  const reduced = React.useRef(false);

  React.useEffect(() => {
    reduced.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }, []);

  React.useEffect(() => {
    if (!embla) return;
    const onSelect = () => setSelected(embla.selectedScrollSnap());
    embla.on('select', onSelect);
    onSelect();
    return () => {
      embla.off('select', onSelect);
    };
  }, [embla]);

  const scrollTo = (index: number) => embla?.scrollTo(index, reduced.current);
  const slides = images.length ? images : [null];

  return (
    <div className="flex flex-col gap-3 md:flex-row-reverse md:gap-4">
      <div className="relative min-w-0 flex-1">
        <div
          className="overflow-hidden rounded border border-border"
          ref={emblaRef}
          aria-roledescription="carousel"
          aria-label={t('label')}
        >
          <div className="flex">
            {slides.map((image, index) => (
              <div
                key={index}
                className="min-w-0 flex-[0_0_100%]"
                role="group"
                aria-roledescription="slide"
                aria-label={t('slide', { index: index + 1, count: slides.length })}
              >
                <MediaImage
                  image={image}
                  sizes="(min-width: 1024px) 640px, 100vw"
                  priority={index === 0}
                  caption={image?.url ? undefined : `[FOTO: ${productName}]`}
                />
              </div>
            ))}
          </div>
        </div>
        {slides.length > 1 ? (
          <>
            <button
              type="button"
              onClick={() => embla?.scrollPrev(reduced.current)}
              aria-label={t('previous')}
              className="absolute left-2 top-1/2 hidden size-10 -translate-y-1/2 items-center justify-center rounded border border-border bg-paper hover:border-ink md:inline-flex"
            >
              <ChevronLeft className="size-5" aria-hidden="true" strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={() => embla?.scrollNext(reduced.current)}
              aria-label={t('next')}
              className="absolute right-2 top-1/2 hidden size-10 -translate-y-1/2 items-center justify-center rounded border border-border bg-paper hover:border-ink md:inline-flex"
            >
              <ChevronRight className="size-5" aria-hidden="true" strokeWidth={1.5} />
            </button>
            {/* Phones have no arrows (they would sit on top of the photo) — the dots are the
                keyboard/screen-reader control there, with a 24 px tap area around the 6 px bar. */}
            <div
              className="mt-1 flex justify-center gap-0.5 md:hidden"
              role="tablist"
              aria-label={t('thumbnails')}
            >
              {slides.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  role="tab"
                  aria-selected={i === selected}
                  aria-label={t('slide', { index: i + 1, count: slides.length })}
                  onClick={() => scrollTo(i)}
                  className="inline-flex size-6 items-center justify-center rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-frost"
                >
                  <span
                    className={cn(
                      'block h-1.5 w-6 rounded-full',
                      i === selected ? 'bg-ink' : 'bg-border-strong',
                    )}
                  />
                </button>
              ))}
            </div>
          </>
        ) : null}
      </div>
      {slides.length > 1 ? (
        <ol className="hidden w-20 flex-col gap-2 md:flex" aria-label={t('thumbnails')}>
          {slides.map((image, index) => (
            <li key={index}>
              <button
                type="button"
                onClick={() => scrollTo(index)}
                aria-label={t('slide', { index: index + 1, count: slides.length })}
                aria-current={index === selected ? 'true' : undefined}
                className={cn(
                  'block w-full overflow-hidden rounded border',
                  index === selected ? 'border-ink' : 'border-border hover:border-steel',
                )}
              >
                <MediaImage image={image} sizes="80px" aspect="1/1" />
              </button>
            </li>
          ))}
        </ol>
      ) : null}
    </div>
  );
}
