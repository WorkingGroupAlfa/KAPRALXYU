import type { Metadata } from 'next';
import {
  ArrowRight,
  Droplets,
  Flame,
  HardHat,
  Snowflake,
  Thermometer,
  Wind,
  Wrench,
  type LucideIcon,
} from 'lucide-react';
import { hasLocale } from 'next-intl';
import { getFormatter, getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { getPathname } from '@/i18n/navigation';
import { routing, type Locale } from '@/i18n/routing';
import { getCompany } from '@/lib/settings';
import { getInStockHighlights } from '@/lib/catalog/products';
import { categoryHref, flattenTree, getCategoryByKey, getCategoryTree } from '@/lib/catalog/tree';
import { listGuides } from '@/lib/content/pages';
import { buildAlternates } from '@/lib/seo/alternates';
import { websiteJsonLd } from '@/lib/seo/jsonld';
import { siteName } from '@/lib/site';
import { ButtonLink } from '@/components/ui/button';
import { ProductCard } from '@/components/catalog/product-card';
import { TempAxisTrack } from '@/components/catalog/temp-axis';
import { HeroForm } from '@/components/home/hero-form';
import { HeroVideo } from '@/components/home/hero-video';
import { SlovakiaMap } from '@/components/home/slovakia-map';
import { JsonLd } from '@/components/seo/json-ld';
import { Banners } from '@/components/marketing/banners';

// ISR: segment config must be a literal (Next.js static analysis).
export const revalidate = 3600;

type Props = { params: Promise<{ locale: Locale }> };

const ICONS: Record<string, LucideIcon> = {
  Snowflake,
  Thermometer,
  Wind,
  Flame,
  Droplets,
  Wrench,
  HardHat,
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'home' });
  const tc = await getTranslations({ locale, namespace: 'common' });
  return {
    // Same-segment pages do not inherit the layout's title template, so the suffix is explicit here.
    title: `${tc('tagline')} | ${siteName}`,
    description: t('heroSubtitle'),
    alternates: buildAlternates('/', locale),
    openGraph: {
      title: `${tc('tagline')} | ${siteName}`,
      description: t('heroSubtitle'),
      type: 'website',
      locale,
    },
  };
}

export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  const company = await getCompany();
  // Root-level asset requests (e.g. /favicon.ico) bypass the middleware and land here with a bogus locale.
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations('home');
  const tc = await getTranslations('common');
  const format = await getFormatter();

  const [tree, wallMounted, highlights, guides] = await Promise.all([
    getCategoryTree(),
    getCategoryByKey('nastenne-klimatizacie'),
    getInStockHighlights(locale, 4),
    listGuides(locale, 3),
  ]);
  const axisCategories = flattenTree(tree)
    .filter((c) => c.thermalPosition !== null && c.translations[locale] && c.paths[locale])
    .filter((c) => c.depth === 0 || c.key === 'mobilne-klimatizacie')
    .sort((a, b) => (a.thermalPosition ?? 0) - (b.thermalPosition ?? 0));
  const catalogHref =
    (wallMounted && categoryHref(wallMounted, locale)) ?? getPathname({ href: '/katalog', locale });
  const yearsOnMarket = new Date().getFullYear() - company.foundedYear;
  const steps = ['1', '2', '3', '4'] as const;

  return (
    <>
      <JsonLd data={websiteJsonLd(locale, getPathname({ href: '/vyhladavanie', locale }))} />

      {/* HERO — pain → solution headline and the enquiry form, filling the screen under the header. */}
      <section className="hero-screen relative isolate flex items-center overflow-hidden bg-ink text-white">
        <HeroVideo />
        <div className="absolute inset-0 bg-linear-to-b from-ink/65 to-ink/55 md:bg-linear-to-r md:from-ink/75 md:to-ink/25" aria-hidden="true" />
        <div className="container-content relative py-4 md:py-12">
          <h1 className="max-w-[56rem] text-xl text-white md:text-4xl">
            <span className="block text-[#ff8a70]">{t('hero.pain')}</span>
            <span className="mt-1 block text-[#5fd98c] md:mt-2">{t('hero.solution')}</span>
          </h1>
          <p className="mt-3 max-w-[44rem] text-base text-white/90 md:mt-5 md:text-lg">
            {t('heroSubtitle')}
          </p>
          <div className="mt-4 md:mt-10">
            <HeroForm phone={{ display: company.phone, href: company.phoneHref }} />
          </div>
        </div>
      </section>

      <Banners placement="home_top" locale={locale} className="container-content pt-8" />

      {/* CATEGORY AXIS — position on the cooling↔heating axis carries meaning. */}
      <section className="section-gap border-b border-border">
        <div className="container-content">
          <h2 className="sr-only">{t('axis.label')}</h2>
          <TempAxisTrack
            labels={{
              cooling: t('axis.cooling'),
              heating: t('axis.heating'),
              axis: t('axis.label'),
            }}
          >
            <ol className="mt-6 grid gap-3 md:grid-cols-3 lg:grid-cols-6">
              {axisCategories.map((c) => {
                const tr = c.translations[locale];
                const href = categoryHref(c, locale);
                const Icon = c.iconKey ? ICONS[c.iconKey] : undefined;
                if (!tr || !href) return null;
                const pos = c.thermalPosition ?? 0;
                const tone = pos < -30 ? 'bg-frost' : pos > 30 ? 'bg-ember' : 'temp-axis';
                return (
                  <li key={c.id}>
                    <a
                      href={href}
                      className="group flex h-full flex-col gap-3 rounded border border-border bg-paper p-4 no-underline transition-colors hover:border-ink"
                    >
                      <span className={`h-[3px] w-10 rounded ${tone}`} aria-hidden="true" />
                      <span className="flex items-center gap-2">
                        {Icon ? (
                          <Icon
                            className="size-5 text-steel"
                            aria-hidden="true"
                            strokeWidth={1.5}
                          />
                        ) : null}
                        <span className="font-semibold group-hover:underline">{tr.name}</span>
                      </span>
                      <span className="mt-auto flex items-center gap-1 text-sm text-steel">
                        {t('axis.browse')}
                        <ArrowRight className="size-4" aria-hidden="true" strokeWidth={1.5} />
                      </span>
                    </a>
                  </li>
                );
              })}
            </ol>
          </TempAxisTrack>
        </div>
      </section>

      {/* IN STOCK */}
      {highlights.length > 0 ? (
        <section className="section-gap border-b border-border">
          <div className="container-content">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2>{t('inStock.title')}</h2>
                <p className="mt-2 text-steel">{t('inStock.subtitle')}</p>
              </div>
              <a href={`${catalogHref}?stock=1`} className="font-semibold">
                {t('inStock.all')}
              </a>
            </div>
            <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {highlights.map((p, i) => (
                <li key={p.id}>
                  <ProductCard product={p} priority={i < 2} className="h-full" />
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {/* INSTALLATION */}
      <section className="section-gap border-b border-border">
        <div className="container-content grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <h2>{t('installation.title')}</h2>
            <p className="mt-4 text-steel">{t('installation.body')}</p>
            <ol className="mt-6 flex flex-col divide-y divide-border border-y border-border">
              {steps.map((step, index) => (
                <li key={step} className="flex gap-5 py-3">
                  <span
                    className="data w-8 shrink-0 text-lg font-medium text-steel"
                    aria-hidden="true"
                  >
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span>{t(`installation.steps.${step}`)}</span>
                </li>
              ))}
            </ol>
            <ButtonLink href="/montaz" variant="ember" className="mt-6">
              {t('installation.cta')}
            </ButtonLink>
          </div>
          <div className="md:col-span-6 md:col-start-7">
            <SlovakiaMap caption={t('installation.mapCaption')} />
          </div>
        </div>
      </section>

      {/* TRUST — numbers, not cards. */}
      <section className="section-gap border-b border-border">
        <div className="container-content">
          <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <li className="flex flex-col gap-2">
              <span className="font-display text-4xl font-semibold leading-none">
                {yearsOnMarket}
              </span>
              <span className="text-steel">{t('trust.years')}</span>
            </li>
            <li className="flex flex-col gap-2">
              <span className="font-display text-4xl font-semibold leading-none">
                {format.number(company.completedInstallations)}
              </span>
              <span className="text-steel">{t('trust.installs')}</span>
            </li>
            <li className="font-display text-xl font-semibold">{t('trust.fgas')}</li>
            <li className="font-display text-xl font-semibold">{t('trust.service')}</li>
          </ul>
          <p className="mt-6 text-sm text-steel">
            {tc('callUs')}:{' '}
            <a
              href={company.phoneHref}
              className="data inline-flex min-h-6 items-center font-semibold text-ink"
            >
              {company.phone}
            </a>{' '}
            · {tc('phoneHours')}
          </p>
        </div>
      </section>

      {/* GUIDES */}
      {guides.length > 0 ? (
        <section className="section-gap">
          <div className="container-content">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2>{t('guides.title')}</h2>
              <a href={getPathname({ href: '/poradna', locale })} className="font-semibold">
                {t('guides.all')}
              </a>
            </div>
            <ul className="mt-8 grid gap-4 md:grid-cols-3">
              {guides.map((g) => (
                <li key={g.id}>
                  <a
                    href={g.href}
                    className="flex h-full flex-col gap-3 rounded border border-border p-5 no-underline transition-colors hover:border-ink"
                  >
                    <span className="eyebrow">{t('guides.eyebrow')}</span>
                    <span className="font-display text-xl font-semibold leading-tight">
                      {g.title}
                    </span>
                    {g.excerpt ? <span className="text-sm text-steel">{g.excerpt}</span> : null}
                    <span className="mt-auto flex items-center gap-1 text-sm font-semibold">
                      {t('guides.read')}
                      <ArrowRight className="size-4" aria-hidden="true" strokeWidth={1.5} />
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}
    </>
  );
}
