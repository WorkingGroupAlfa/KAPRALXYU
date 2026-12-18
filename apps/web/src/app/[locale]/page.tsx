import { FastLink } from '@/components/ui/fast-link';
import type { Metadata } from 'next';
import {
  ArrowRight,
  Droplets,
  Flame,
  HardHat,
  Ruler,
  ShieldCheck,
  Snowflake,
  Thermometer,
  Wind,
  Wrench,
  type LucideIcon,
} from 'lucide-react';
import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { getPathname } from '@/i18n/navigation';
import { routing, type Locale } from '@/i18n/routing';
import { getCompany } from '@/lib/settings';
import { getHomeProducts } from '@/lib/catalog/products';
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
import { ServiceZoneMap } from '@/components/home/service-zone-map';
import { SocialProof } from '@/components/home/social-proof';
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

  const [tree, wallMounted, home, guides] = await Promise.all([
    getCategoryTree(),
    getCategoryByKey('nastenne-klimatizacie'),
    getHomeProducts(locale, 4),
    listGuides(locale, 3),
  ]);
  const axisCategories = flattenTree(tree)
    .filter((c) => c.thermalPosition !== null && c.translations[locale] && c.paths[locale])
    .filter((c) => c.depth === 0 || c.key === 'mobilne-klimatizacie')
    .sort((a, b) => (a.thermalPosition ?? 0) - (b.thermalPosition ?? 0));
  const catalogHref =
    (wallMounted && categoryHref(wallMounted, locale)) ?? getPathname({ href: '/katalog', locale });
  const steps = ['1', '2', '3', '4'] as const;
  const installHref = getPathname({ href: '/montaz', locale });
  const services = [
    { key: 'survey', icon: Ruler, href: `${installHref}#obhliadka` },
    { key: 'install', icon: Wrench, href: installHref },
    { key: 'heatPump', icon: Thermometer, href: `${installHref}#obhliadka` },
    { key: 'care', icon: ShieldCheck, href: getPathname({ href: '/kontakt', locale }) },
  ] as const;

  return (
    <>
      <JsonLd data={websiteJsonLd(locale, getPathname({ href: '/vyhladavanie', locale }))} />

      {/* HERO — one promise to the customer and the enquiry form, filling the screen under the header. */}
      <section className="hero-screen relative isolate flex items-center overflow-hidden bg-ink text-white">
        <HeroVideo />
        <div
          className="absolute inset-0 bg-linear-to-b from-ink/65 to-ink/55 md:from-ink/55 md:to-ink/45"
          aria-hidden="true"
        />
        <div className="container-content relative py-4 md:py-12">
          <h1 className="text-center text-[clamp(1.375rem,6.8vw,1.9412rem)] text-white md:text-4xl">
            <span className="block">{t('hero.line1')}</span>
            <span className="block">{t('hero.line2')}</span>
          </h1>
          <p className="mx-auto mt-3 max-w-[48rem] text-center text-base text-white/90 md:mt-5 md:text-lg">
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
          <h2 className="mb-6 md:mb-8">{t('axis.title')}</h2>
          <TempAxisTrack
            labels={{
              cooling: t('axis.cooling'),
              heating: t('axis.heating'),
              axis: t('axis.label'),
            }}
          >
            <ol className="mt-5 grid gap-2 md:mt-6 md:grid-cols-3 md:gap-4 lg:grid-cols-5">
              {axisCategories.map((c) => {
                const tr = c.translations[locale];
                const href = categoryHref(c, locale);
                const Icon = (c.iconKey && ICONS[c.iconKey]) || Wind;
                if (!tr || !href) return null;
                const pos = c.thermalPosition ?? 0;
                const tone = pos < -30 ? 'bg-frost' : pos > 30 ? 'bg-ember' : 'temp-axis';
                return (
                  <li key={c.id}>
                    <FastLink
                      eager
                      href={href}
                      className="group flex h-full min-h-14 items-center gap-3 rounded border border-border bg-paper px-4 py-3 card-lift no-underline md:flex-col md:items-start md:p-5"
                    >
                      <span
                        className={`h-6 w-[3px] shrink-0 rounded md:h-[3px] md:w-10 ${tone}`}
                        aria-hidden="true"
                      />
                      <span className="flex items-start gap-2">
                        <Icon
                          className="mt-1 size-5 shrink-0 text-steel"
                          aria-hidden="true"
                          strokeWidth={1.5}
                        />
                        <span className="title-fill font-semibold">{tr.name}</span>
                      </span>
                      <span className="title-fill ml-auto flex items-center gap-1 text-sm text-steel md:ml-0 md:mt-auto md:pt-2">
                        <span className="hidden md:inline">{t('axis.browse')}</span>
                        <ArrowRight className="size-4" aria-hidden="true" strokeWidth={1.5} />
                      </span>
                    </FastLink>
                  </li>
                );
              })}
            </ol>
          </TempAxisTrack>

          {home.products.length > 0 ? (
            <div className="mt-10 md:mt-14">
              <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
                <h3 className="text-xl md:text-2xl">
                  {t(home.onSale ? 'products.saleTitle' : 'products.title')}
                </h3>
                <FastLink
                  eager
                  href={catalogHref}
                  className="link-fill inline-flex min-h-10 items-center font-semibold"
                >
                  {t('products.all')}
                </FastLink>
              </div>
              {/* Phones: a swipeable row, the next card peeks in; from sm up a grid. */}
              <ul className="relative -mx-[16px] mt-4 flex snap-x snap-mandatory scroll-px-[16px] gap-3 overflow-x-auto px-[16px] [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:px-0 md:mt-6 lg:grid-cols-4">
                {home.products.map((p) => (
                  <li key={p.id} className="w-[82%] shrink-0 snap-start sm:w-auto">
                    <ProductCard product={p} className="h-full" />
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </section>

      {/* SERVICES */}
      <section className="section-gap border-b border-border bg-panel">
        <div className="container-content">
          <h2>{t('services.title')}</h2>
          <p className="mt-3 text-steel">{t('services.lead')}</p>
          <ul className="mt-6 grid gap-x-6 sm:grid-cols-2 md:mt-10 lg:grid-cols-4">
            {services.map(({ key, icon: Icon, href }) => (
              <li key={key} className="flex flex-col border-t border-border-strong py-6 lg:pb-0">
                <Icon className="size-7 text-ember" aria-hidden="true" strokeWidth={1.5} />
                <h3 className="mt-4 text-lg">{t(`services.${key}.title`)}</h3>
                <p className="mb-3 mt-2 text-steel">{t(`services.${key}.text`)}</p>
                <FastLink
                  href={href}
                  className="mt-auto inline-flex min-h-10 items-center gap-1 self-start font-semibold no-underline link-fill"
                >
                  {t(`services.${key}.link`)}
                  <ArrowRight className="size-4" aria-hidden="true" strokeWidth={1.5} />
                </FastLink>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* INSTALLATION */}
      <section className="section-gap border-b border-border">
        <div className="container-content grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2>{t('installation.title')}</h2>
            <p className="mt-4 text-steel">{t('installation.body')}</p>
            <ol className="mt-6 flex flex-col divide-y divide-border border-y border-border">
              {steps.map((step, index) => (
                <li key={step} className="flex gap-4 py-3">
                  <span className="data w-5 shrink-0 font-semibold text-steel" aria-hidden="true">
                    {index + 1}
                  </span>
                  <span>{t(`installation.steps.${step}`)}</span>
                </li>
              ))}
            </ol>
            <ButtonLink href="/montaz" variant="ember" className="mt-6">
              {t('installation.cta')}
            </ButtonLink>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <ServiceZoneMap caption={t('installation.mapCaption')} />
          </div>
        </div>
      </section>

      <SocialProof />

      {/* GUIDES */}
      {guides.length > 0 ? (
        <section className="section-gap">
          <div className="container-content">
            <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
              <h2>{t('guides.title')}</h2>
              <FastLink
                href={getPathname({ href: '/poradna', locale })}
                className="link-fill inline-flex min-h-10 items-center font-semibold"
              >
                {t('guides.all')}
              </FastLink>
            </div>
            <ul className="mt-6 grid gap-4 md:grid-cols-3">
              {guides.map((g) => (
                <li key={g.id}>
                  <FastLink
                    href={g.href}
                    className="flex h-full flex-col gap-3 rounded border border-border bg-paper p-5 group card-lift no-underline"
                  >
                    <span className="title-fill font-display text-lg font-semibold leading-snug">
                      {g.title}
                    </span>
                    {g.excerpt ? <span className="text-sm text-steel">{g.excerpt}</span> : null}
                    <span className="title-fill mt-auto flex items-center gap-1 text-sm font-semibold">
                      {t('guides.read')}
                      <ArrowRight className="size-4" aria-hidden="true" strokeWidth={1.5} />
                    </span>
                  </FastLink>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}
    </>
  );
}
