import type { Metadata } from 'next';
import { Check, Phone, ShieldCheck, Undo2 } from 'lucide-react';
import { getFormatter, getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { getPathname, Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { getCompany } from '@/lib/settings';
import {
  getAllProductPaths,
  getAlternativesByCapacity,
  getProductBySlug,
  getRelatedProducts,
} from '@/lib/catalog/products';
import { categoryHref, getCategoryById, getCategoryTrail } from '@/lib/catalog/tree';
import { buildEntityAlternates } from '@/lib/seo/alternates';
import { breadcrumbJsonLd, faqJsonLd, productJsonLd } from '@/lib/seo/jsonld';
import { getInstallationTariff } from '@/lib/settings';
import { Breadcrumbs } from '@/components/catalog/breadcrumbs';
import { RelatedGuides } from '@/components/content/related-guides';
import { TrackEvent } from '@/components/analytics/track';
import { toEur } from '@/lib/analytics/events';
import { listGuidesForCategories } from '@/lib/content/pages';
import { CompareToggle } from '@/components/catalog/compare-toggle';
import { EnergyLabel } from '@/components/catalog/energy-label';
import { FaqAccordion } from '@/components/catalog/faq-accordion';
import { ProductCard } from '@/components/catalog/product-card';
import { TempAxisRange } from '@/components/catalog/temp-axis';
import { AlternateLinksProvider } from '@/components/layout/alternate-links';
import { BuyBox } from '@/components/product/buy-box';
import { Gallery } from '@/components/product/gallery';
import { NotifyForm } from '@/components/product/notify-form';
import { ParametersTable } from '@/components/product/parameters-table';
import { StickyBar } from '@/components/product/sticky-bar';
import { JsonLd } from '@/components/seo/json-ld';
import { Tab, TabList, TabPanel, Tabs } from '@/components/ui/tabs';

// ISR: segment config must be a literal (Next.js static analysis).
export const revalidate = 3600;

/**
 * Prerender every active product in every locale at build time (ISR afterwards: `revalidate` +
 * tag revalidation from the admin). Prerendering matters here because the storefront reaches this
 * route through a locale rewrite in the middleware, and Next only serves rewritten ISR pages from
 * the cache when they exist at build time — products created later are rendered on demand until the
 * next build. When the DB is unreachable at build (CI without a database) the list is empty and
 * everything renders on demand.
 */
export async function generateStaticParams(): Promise<Array<{ locale: string; slug: string }>> {
  try {
    const paths = await getAllProductPaths();
    return paths.flatMap((p) =>
      Object.entries(p.paths).flatMap(([locale, path]) => {
        const slug = path?.split('/').pop();
        return slug ? [{ locale, slug }] : [];
      }),
    );
  } catch {
    return [];
  }
}

type Props = { params: Promise<{ locale: Locale; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const product = await getProductBySlug(slug, locale);
  if (!product) return {};
  const title = product.metaTitle ?? product.name;
  const description = product.metaDescription ?? product.shortDescription ?? undefined;
  const images = product.gallery.map((g) => g.url).filter((u): u is string => Boolean(u));
  return {
    title,
    description,
    alternates: buildEntityAlternates(product.pathsByLocale, locale),
    openGraph: {
      title,
      description,
      type: 'website',
      locale,
      ...(images.length ? { images } : {}),
    },
    twitter: { card: images.length ? 'summary_large_image' : 'summary', title, description },
  };
}

export default async function ProductPage({ params }: Props) {
  const { locale, slug } = await params;

  const company = await getCompany();
  setRequestLocale(locale);
  const product = await getProductBySlug(slug, locale);
  if (!product) notFound();

  const t = await getTranslations();
  const format = await getFormatter();
  const [related, category, tariff] = await Promise.all([
    getRelatedProducts(product.id, locale),
    getCategoryById(product.categoryId),
    getInstallationTariff(),
  ]);
  const trail = category ? await getCategoryTrail(category) : [];
  const relatedGuides = await listGuidesForCategories(
    locale,
    trail.map((n) => n.key),
  );
  const soldOut = product.stock.status === 'sold_out';
  const alternatives = related.alternatives.length
    ? related.alternatives
    : soldOut
      ? await getAlternativesByCapacity(product, locale)
      : [];
  const installationService = related.requiredServices[0] ?? null;

  const home = getPathname({ href: '/', locale });
  const crumbs = [
    { name: t('common.home'), href: home },
    ...trail.map((n) => ({
      name: n.translations[locale]?.name ?? n.key,
      href: categoryHref(n, locale) ?? '#',
    })),
    { name: product.name, href: product.href },
  ];
  const kw = product.coolingKw ?? product.heatingKw;
  const areaLabel =
    product.areaMinM2 && product.areaMaxM2
      ? t('product.forArea', { min: product.areaMinM2, max: product.areaMaxM2 })
      : null;
  const money = (c: number) => format.number(c / 100, 'currency');
  const warrantyYears = Math.round(product.warrantyMonths / 12);

  const stockLabel =
    product.stock.status === 'in_stock'
      ? `${t('stock.inStock', { count: product.stock.available })} · ${t('stock.delivery', { min: 2, max: 4 })}`
      : product.stock.status === 'sold_out'
        ? t('stock.soldOut')
        : t('stock.backorder', {
            min: product.stock.leadTimeDays,
            max: product.stock.leadTimeDays + 4,
          });

  return (
    <AlternateLinksProvider links={product.pathsByLocale}>
      <div className="container-content py-6 md:py-10">
        <JsonLd
          data={[
            productJsonLd(product, locale, product.href),
            breadcrumbJsonLd(crumbs),
            faqJsonLd(product.faq),
          ]}
        />
        <Breadcrumbs items={crumbs} />

        {/* FIRST SCREEN */}
        <div className="mt-6 grid gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="min-w-0 lg:col-span-7">
            <Gallery images={product.gallery} productName={product.name} />
          </div>
          <div className="flex min-w-0 flex-col gap-5 lg:col-span-5">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-steel">
              {product.brandName ? (
                <span className="font-semibold text-ink">{product.brandName}</span>
              ) : null}
              <span className="data">SKU {product.sku}</span>
            </div>
            <h1 className="text-2xl md:text-3xl">{product.name}</h1>
            {kw ? (
              <p className="data flex flex-wrap items-baseline gap-x-2 text-lg">
                <span className="text-2xl font-medium">{format.number(kw, 'kw')} kW</span>
                {areaLabel ? <span className="text-steel">· {areaLabel}</span> : null}
              </p>
            ) : null}
            <div className="flex flex-wrap items-center gap-2 border-t border-border pt-4">
              <EnergyLabel
                productName={product.name}
                cooling={product.energyClassCooling}
                heating={product.energyClassHeating}
                scaleTop={product.energyScaleTop}
                scaleBottom={product.energyScaleBottom}
                seer={product.seer}
                scop={product.scop}
                documents={product.documents}
              />
              {product.noiseIndoorDb ? (
                <span className="data inline-flex h-9 items-center rounded border border-border-strong px-2.5 text-sm">
                  {t('product.from')} {product.noiseIndoorDb} dB
                </span>
              ) : null}
              {product.refrigerantType ? (
                <span className="data inline-flex h-9 items-center rounded border border-border-strong px-2.5 text-sm">
                  {product.refrigerantType}
                </span>
              ) : null}
            </div>

            <div id="buy-cta">
              <BuyBox
                product={product}
                tariff={tariff}
                installationVariantId={installationService?.variantId ?? null}
              />
            </div>

            {soldOut ? (
              <section
                className="rounded border border-border bg-surface p-4"
                aria-labelledby="notify-title"
              >
                <h2 id="notify-title" className="text-lg">
                  {t('product.notify.title')}
                </h2>
                <p className="mb-3 mt-1 text-sm text-steel">{t('product.notify.body')}</p>
                <NotifyForm productId={product.id} />
              </section>
            ) : null}

            <ul className="flex flex-col gap-2 border-t border-border pt-4 text-sm">
              <li className="flex items-center gap-2">
                <ShieldCheck className="size-4 text-steel" aria-hidden="true" strokeWidth={1.5} />
                {t('product.warrantyLine', { years: warrantyYears })}
              </li>
              <li className="flex items-center gap-2">
                <Undo2 className="size-4 text-steel" aria-hidden="true" strokeWidth={1.5} />
                <Link
                  href="/odstupenie-od-zmluvy"
                  className="inline-flex min-h-6 items-center text-ink"
                >
                  {t('product.returnLine')}
                </Link>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="size-4 text-steel" aria-hidden="true" strokeWidth={1.5} />
                {t('common.callUs')}:{' '}
                <a
                  href={company.phoneHref}
                  className="data inline-flex min-h-6 items-center font-semibold"
                >
                  {company.phone}
                </a>
              </li>
            </ul>
            <div>
              <CompareToggle productId={product.id} size="md" />
            </div>
          </div>
        </div>

        {/* TEMPERATURE AXIS */}
        {product.operatingTempMinC !== null && product.operatingTempMaxC !== null ? (
          <section className="mt-12 max-w-[46rem] rounded border border-border p-5">
            <TempAxisRange
              minC={product.operatingTempMinC}
              maxC={product.operatingTempMaxC}
              labels={{
                title: t('product.operatingRange'),
                cooling: t('home.axis.cooling'),
                heating: t('home.axis.heating'),
                range: `${product.operatingTempMinC} … +${product.operatingTempMaxC} °C`,
              }}
            />
          </section>
        ) : null}

        {/* USP */}
        {product.uspBullets.length ? (
          <ul className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {product.uspBullets.map((b) => (
              <li key={b} className="flex items-start gap-2 text-base">
                <Check
                  className="mt-1 size-4 shrink-0 text-frost"
                  aria-hidden="true"
                  strokeWidth={2}
                />
                {b}
              </li>
            ))}
          </ul>
        ) : null}

        {/* TABS */}
        <Tabs defaultValue="description" className="mt-12">
          <TabList>
            <Tab value="description">{t('product.tabs.description')}</Tab>
            <Tab value="parameters">{t('product.tabs.parameters')}</Tab>
            <Tab value="documents">{t('product.tabs.documents')}</Tab>
            {product.requiresCertifiedInstall ? (
              <Tab value="installation">{t('product.tabs.installation')}</Tab>
            ) : null}
            {product.faq.length ? <Tab value="faq">{t('product.tabs.faq')}</Tab> : null}
            {product.reviews.count ? (
              <Tab value="reviews">
                {t('product.tabs.reviews', { count: product.reviews.count })}
              </Tab>
            ) : null}
          </TabList>
          <TabPanel value="description">
            <div
              className="max-w-[68ch] [&_p]:mt-4 [&_p:first-child]:mt-0"
              dangerouslySetInnerHTML={{ __html: product.descriptionHtml ?? '' }}
            />
            <div className="mt-8 max-w-[68ch] rounded border border-border p-5">
              <h2 className="text-lg">{t('product.safety.title')}</h2>
              <p className="mt-2 text-sm text-steel">
                {t('product.safety.body', { brand: product.brandName ?? company.legalName })}
              </p>
              {product.manufacturer ? (
                <p className="mt-2 text-sm text-steel">
                  {t('product.safety.manufacturer', {
                    name: product.manufacturer.name,
                    address: product.manufacturer.address ?? '',
                    email: product.manufacturer.email ?? '',
                  })}
                </p>
              ) : (
                <p className="mt-2 text-sm text-steel">{t('product.safety.manufacturerMissing')}</p>
              )}
              {product.manufacturer?.euResponsibleName ? (
                <p className="mt-2 text-sm text-steel">
                  {t('product.safety.euResponsible', {
                    name: product.manufacturer.euResponsibleName,
                    address: product.manufacturer.euResponsibleAddress ?? '',
                    email: product.manufacturer.euResponsibleEmail ?? '',
                  })}
                </p>
              ) : null}
              <p className="mt-2 text-sm text-steel">
                {t('product.safety.importer', {
                  company: company.legalName,
                  address: `${company.street}, ${company.postalCode} ${company.city}`,
                })}
              </p>
            </div>
            <div className="mt-6 max-w-[68ch] rounded border border-border p-5">
              <h2 className="text-lg">{t('product.warranty.title')}</h2>
              <p className="mt-2 text-sm text-steel">{t('product.warranty.legal')}</p>
              <p className="mt-2 text-sm text-steel">
                {t('product.warranty.commercial', {
                  years: warrantyYears,
                  brand: product.brandName ?? '',
                })}
              </p>
            </div>
          </TabPanel>
          <TabPanel value="parameters">
            <ParametersTable attributes={product.attributes} />
          </TabPanel>
          <TabPanel value="documents">
            <ul className="flex max-w-[46rem] flex-col divide-y divide-border border-y border-border">
              {product.documents.map((d) => (
                <li key={d.kind} className="flex items-center justify-between gap-4 py-3">
                  <span>{t(`product.documents.${d.kind}`)}</span>
                  {d.hasFile ? (
                    <a
                      href={d.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-semibold"
                    >
                      PDF
                    </a>
                  ) : (
                    <span className="text-sm text-steel">{t('energy.missing')}</span>
                  )}
                </li>
              ))}
              {product.documents.length === 0 ? (
                <li className="py-3 text-steel">{t('product.documents.none')}</li>
              ) : null}
            </ul>
          </TabPanel>
          {product.requiresCertifiedInstall ? (
            <TabPanel value="installation">
              <div className="max-w-[68ch] rounded border border-border bg-surface p-5">
                <p>{t('product.fgas', { refrigerant: product.refrigerantType ?? 'R32' })}</p>
                {product.refrigerantChargeKg && product.refrigerantGwp ? (
                  <p className="data mt-3 text-sm text-steel">
                    {product.refrigerantType} · GWP {product.refrigerantGwp} ·{' '}
                    {format.number(product.refrigerantChargeKg, { maximumFractionDigits: 2 })} kg ·{' '}
                    {format.number((product.refrigerantChargeKg * product.refrigerantGwp) / 1000, {
                      maximumFractionDigits: 2,
                    })}{' '}
                    t CO₂e
                  </p>
                ) : null}
              </div>
              {installationService ? (
                <div className="mt-6 max-w-[68ch]">
                  <h2 className="text-lg">{installationService.name}</h2>
                  <p className="mt-2 text-steel">{installationService.shortDescription}</p>
                  <p className="data mt-2 font-semibold">{money(installationService.priceCents)}</p>
                </div>
              ) : null}
            </TabPanel>
          ) : null}
          {product.faq.length ? (
            <TabPanel value="faq">
              <div className="max-w-[46rem]">
                <FaqAccordion items={product.faq} />
              </div>
            </TabPanel>
          ) : null}
          {product.reviews.count ? (
            <TabPanel value="reviews">
              <div className="max-w-[46rem]">
                <p className="text-sm text-steel">
                  {t('product.reviews.summary', {
                    average: product.reviews.average ?? 0,
                    count: product.reviews.count,
                  })}
                </p>
                <ul className="mt-4 divide-y divide-border">
                  {product.reviews.items.map((r) => (
                    <li key={r.id} className="py-4">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                        <span
                          className="data font-semibold"
                          aria-label={t('product.reviews.rating', { rating: r.rating })}
                        >
                          {'★'.repeat(r.rating)}
                          <span className="text-border-strong">{'★'.repeat(5 - r.rating)}</span>
                        </span>
                        <span className="font-semibold">{r.authorName}</span>
                        {r.isVerifiedPurchase ? (
                          <span className="rounded bg-surface px-1.5 text-xs text-steel">
                            {t('product.reviews.verified')}
                          </span>
                        ) : null}
                        <time dateTime={r.createdAt} className="text-xs text-steel">
                          {format.dateTime(new Date(r.createdAt), { dateStyle: 'medium' })}
                        </time>
                      </div>
                      {r.title ? <p className="mt-1 font-semibold">{r.title}</p> : null}
                      <p className="mt-1 text-steel">{r.body}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </TabPanel>
          ) : null}
        </Tabs>

        {/* OFTEN BOUGHT TOGETHER */}
        {related.accessories.length || related.requiredServices.length ? (
          <section className="mt-16">
            <h2>{t('product.together')}</h2>
            <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[...related.requiredServices, ...related.accessories].map((p) => (
                <li key={p.id}>
                  <ProductCard product={p} compact className="h-full" />
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {/* ALTERNATIVES */}
        {alternatives.length ? (
          <section className="mt-16">
            <h2>{t('product.alternatives')}</h2>
            <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {alternatives.slice(0, 3).map((p) => (
                <li key={p.id}>
                  <ProductCard product={p} className="h-full" />
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {/* RELATED GUIDES (product → guide) */}
        <RelatedGuides guides={relatedGuides} className="mt-16" />
        <TrackEvent
          event="view_item"
          payload={{
            currency: 'EUR',
            value: toEur(product.priceCents),
            items: [
              {
                item_id: product.sku,
                item_name: product.name,
                item_brand: product.brandName ?? undefined,
                item_category: category?.translations[locale]?.name,
                price: toEur(product.priceCents),
                quantity: 1,
              },
            ],
          }}
        />
      </div>
      <StickyBar
        variantId={product.variantId}
        priceCents={product.priceCents}
        available={!soldOut}
        stockLabel={stockLabel}
      />
    </AlternateLinksProvider>
  );
}
