import type { ReactNode } from 'react';
import type { Metadata } from 'next';
import { Phone, ShieldCheck, Undo2 } from 'lucide-react';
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
import { approxRoomM2, splitName } from '@/lib/catalog/product-name';
import { categoryHref, getCategoryById, getCategoryTrail } from '@/lib/catalog/tree';
import { buildEntityAlternates } from '@/lib/seo/alternates';
import { breadcrumbJsonLd, faqJsonLd, productJsonLd } from '@/lib/seo/jsonld';
import { getInstallationTariff } from '@/lib/settings';
import { BackToListing } from '@/components/catalog/listing-memory';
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
  const { unitKind } = product;
  const name = splitName(product.name, product.brandName);
  // Units: "Daikin Stylish" + codes. Accessories: what it is, then "Daikin BRC1H52".
  const series = name.title ?? (unitKind === 'outdoor' ? product.outdoorModel : null);
  const withBrand = (text: string | null) => [product.brandName, text].filter(Boolean).join(' ');
  const heading = series ? withBrand(series) : (name.note ?? product.name);
  const headingCode =
    unitKind === 'outdoor' || !name.model ? null : series ? name.model : withBrand(name.model);
  const kw = (value: number) => t('product.spec.kw', { value: format.number(value, 'kw') });
  const room = approxRoomM2(product);
  const facts = [
    product.areaMinM2 && product.areaMaxM2
      ? { label: t('product.spec.area'), value: `${product.areaMinM2}–${product.areaMaxM2} m²` }
      : room
        ? { label: t('product.spec.area'), value: t('product.spec.areaApprox', { m2: room }) }
        : null,
    product.coolingKw ? { label: t('product.spec.cooling'), value: kw(product.coolingKw) } : null,
    product.heatingKw ? { label: t('product.spec.heating'), value: kw(product.heatingKw) } : null,
    product.noiseIndoorDb
      ? {
          label: t('product.spec.noise'),
          value: t('product.spec.db', { value: product.noiseIndoorDb }),
        }
      : null,
  ].filter((f) => f !== null);
  // The other half of a multi-split system is in the same category.
  const multisplitHref = category ? categoryHref(category, locale) : null;
  // The catalogue description already lists every highlight; show the strip only when it does not.
  const highlights = product.uspBullets.filter((b) => !product.descriptionHtml?.includes(b));
  const money = (c: number) => format.number(c / 100, 'currency');
  const warrantyYears = Math.round(product.warrantyMonths / 12);
  // 24 months is the statutory minimum, not a manufacturer's extension.
  const extendedWarranty = product.warrantyMonths > 24;

  // The whole tariff up front, the same one the panel and the checkout calculate with.
  const installationPrices = [
    {
      label: t('product.install.labour', { m: tariff.includedPipeLengthM }),
      cents: tariff.baseCents,
    },
    { label: t('installation.lines.materials'), cents: tariff.materialsCents },
    {
      label: t('product.attributes.extra_metre_price'),
      cents: tariff.extraMetreCents + tariff.extraMetreMaterialCents,
    },
    {
      label: t('product.install.height', { floor: tariff.floorSurchargeFrom }),
      cents: tariff.floorSurchargeCents,
    },
    { label: t('installation.lines.pump'), cents: tariff.condensatePumpCents },
  ];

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
      <div className="container-content page-gap">
        <JsonLd
          data={[
            productJsonLd(product, locale, product.href),
            breadcrumbJsonLd(crumbs),
            faqJsonLd(product.faq),
          ]}
        />
        <BackToListing path={product.pathsByLocale[locale] ?? ''} />
        <Breadcrumbs items={crumbs} />

        {/* FIRST SCREEN */}
        <div className="mt-6 grid gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="min-w-0 lg:sticky lg:top-24 lg:col-span-7 lg:self-start">
            <Gallery images={product.gallery} productName={product.name} />
          </div>
          <div className="flex min-w-0 flex-col gap-6 lg:col-span-5">
            <h1 className="text-2xl md:text-3xl">
              {heading}{' '}
              {headingCode ? (
                <span className="mt-2 block break-token font-body text-base font-normal tracking-normal text-steel">
                  {headingCode}
                </span>
              ) : null}
            </h1>

            {unitKind === 'set' ? (
              <p className="-mt-3 font-semibold">{t('product.kind.setLong')}</p>
            ) : unitKind ? (
              <div className="rounded border border-border-strong bg-panel p-4">
                <p className="font-semibold">{t(`product.kind.${unitKind}`)}</p>
                <p className="mt-1 text-sm">
                  {t(`product.kind.${unitKind}Note`, { brand: product.brandName ?? '' })}
                </p>
                {multisplitHref ? (
                  <a
                    href={`${multisplitHref}${product.brandSlug ? `?brand=${product.brandSlug}` : ''}`}
                    className="link-fill mt-1 inline-flex min-h-6 items-center text-sm font-semibold"
                  >
                    {t('product.kind.browse', { brand: product.brandName ?? '' })}
                  </a>
                ) : null}
              </div>
            ) : null}

            {facts.length ? (
              <div>
                <dl className="flex flex-wrap gap-y-4 border-y border-border py-4">
                  {facts.map((f) => (
                    <div key={f.label} className="w-1/2 sm:w-1/4 sm:pr-3">
                      <dt className="text-sm text-steel">{f.label}</dt>
                      <dd className="mt-0.5 whitespace-nowrap text-lg font-semibold tabular-nums">
                        {f.value}
                      </dd>
                    </div>
                  ))}
                </dl>
                {room && !product.areaMinM2 ? (
                  <p className="mt-2 text-sm text-steel">{t('product.roomNote')}</p>
                ) : null}
              </div>
            ) : product.compatibleWith ? (
              <dl className="border-y border-border py-4">
                <dt className="text-sm text-steel">{t('product.spec.fits')}</dt>
                <dd className="mt-0.5 font-semibold">{product.compatibleWith}</dd>
              </dl>
            ) : null}

            {product.energyClassCooling || product.energyClassHeating ? (
              <div>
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
              </div>
            ) : null}

            <div id="buy-cta">
              <BuyBox
                product={product}
                tariff={tariff}
                installationVariantId={installationService?.variantId ?? null}
              />
            </div>

            {soldOut ? (
              <section
                className="rounded border border-border bg-panel p-4"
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
                <ShieldCheck
                  className="size-4 shrink-0 text-steel"
                  aria-hidden="true"
                  strokeWidth={1.5}
                />
                {extendedWarranty
                  ? t('product.warrantyLine', { years: warrantyYears })
                  : t('product.warranty.legal')}
              </li>
              <li className="flex items-center gap-2">
                <Undo2 className="size-4 text-steel" aria-hidden="true" strokeWidth={1.5} />
                <Link
                  href="/odstupenie-od-zmluvy"
                  className="link-fill inline-flex min-h-6 items-center text-ink"
                >
                  {t('product.returnLine')}
                </Link>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="size-4 text-steel" aria-hidden="true" strokeWidth={1.5} />
                {t('common.callUs')}:{' '}
                <a
                  href={company.phoneHref}
                  className="link-fill inline-flex min-h-6 items-center font-semibold tabular-nums"
                >
                  {company.phone}
                </a>
              </li>
            </ul>
            <CompareToggle productId={product.id} className="self-start" />
          </div>
        </div>

        {/* TEMPERATURE AXIS */}
        {product.operatingTempMinC !== null && product.operatingTempMaxC !== null ? (
          <section className="mt-12 max-w-[46rem] rounded border border-border bg-paper p-5">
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

        {/* DETAILS: open sections instead of tabs, because hidden tab panels are easily missed. */}
        <div className="mt-12 md:mt-16">
          {highlights.length || product.descriptionHtml ? (
            <Section title={t('product.tabs.description')}>
              {highlights.length ? (
                <ul className="mb-6 list-disc gap-x-10 pl-5 sm:columns-2 [&_li]:mb-2 [&_li]:break-inside-avoid">
                  {highlights.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              ) : null}
              <div
                className="[&_li]:mb-2 [&_li]:break-inside-avoid [&_p]:mt-4 [&_p:first-child]:mt-0 [&_ul]:mt-5 [&_ul]:list-disc [&_ul]:gap-x-10 [&_ul]:pl-5 sm:[&_ul]:columns-2"
                dangerouslySetInnerHTML={{ __html: product.descriptionHtml ?? '' }}
              />
            </Section>
          ) : null}

          {product.requiresCertifiedInstall ? (
            <Section title={t('product.tabs.installation')}>
              <p>
                {t(unitKind === 'indoor' ? 'product.fgasIndoor' : 'product.fgas', {
                  refrigerant: product.refrigerantType ?? 'R32',
                })}
              </p>
              {product.refrigerantChargeKg && product.refrigerantGwp ? (
                <p className="mt-3 text-sm text-steel">
                  {[
                    product.refrigerantType,
                    `GWP ${product.refrigerantGwp}`,
                    `${format.number(product.refrigerantChargeKg, { maximumFractionDigits: 2 })} kg`,
                    `${format.number(
                      (product.refrigerantChargeKg * product.refrigerantGwp) / 1000,
                      { maximumFractionDigits: 2 },
                    )} t CO₂e`,
                  ]
                    .filter(Boolean)
                    .join(', ')}
                </p>
              ) : null}
              {installationService ? (
                <dl className="mt-6 divide-y divide-border border-y border-border">
                  {installationPrices.map((row) => (
                    <div key={row.label} className="flex justify-between gap-6 py-2.5">
                      <dt>{row.label}</dt>
                      <dd className="shrink-0 font-semibold tabular-nums">{money(row.cents)}</dd>
                    </div>
                  ))}
                </dl>
              ) : null}
              <p className="mt-3 text-sm text-steel">
                {installationService ? t('installation.note') : t('product.install.survey')}
              </p>
            </Section>
          ) : null}
        </div>

        {/* ACCESSORIES: the installation service is not here, it has its own panel next to the price.
            High on the page because cassettes are sold without a panel and a remote control. */}
        {related.accessories.length ? (
          <section className="border-t border-border py-10 md:py-12">
            <h2>{t('product.accessories')}</h2>
            <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {related.accessories.map((p) => (
                <li key={p.id}>
                  <ProductCard product={p} compact className="h-full" />
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <div>
          <Section title={t('product.tabs.parameters')}>
            <ParametersTable attributes={product.attributes} />
            <p className="mt-3 px-3 text-sm text-steel">SKU {product.sku}</p>
          </Section>

          {product.faq.length ? (
            <Section title={t('product.tabs.faq')}>
              <FaqAccordion items={product.faq} />
            </Section>
          ) : null}

          {product.reviews.count ? (
            <Section title={t('product.tabs.reviews', { count: product.reviews.count })}>
              <div>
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
            </Section>
          ) : null}

          <Section title={t('product.warranty.title')}>
            <p>{t('product.warranty.legal')}</p>
            {extendedWarranty ? (
              <p className="mt-3">
                {t('product.warranty.commercial', {
                  years: warrantyYears,
                  brand: product.brandName ?? '',
                })}
              </p>
            ) : null}
          </Section>

          <Section title={t('product.safety.title')}>
            <div className="text-sm text-steel [&_p:first-child]:mt-0">
              <p className="mt-2">
                {t('product.safety.body', { brand: product.brandName ?? company.legalName })}
              </p>
              {product.manufacturer ? (
                <p className="mt-2">
                  {t('product.safety.manufacturer', {
                    name: product.manufacturer.name,
                    address: product.manufacturer.address ?? '',
                    email: product.manufacturer.email ?? '',
                  })}
                </p>
              ) : (
                <p className="mt-2">{t('product.safety.manufacturerMissing')}</p>
              )}
              {product.manufacturer?.euResponsibleName ? (
                <p className="mt-2">
                  {t('product.safety.euResponsible', {
                    name: product.manufacturer.euResponsibleName,
                    address: product.manufacturer.euResponsibleAddress ?? '',
                    email: product.manufacturer.euResponsibleEmail ?? '',
                  })}
                </p>
              ) : null}
              <p className="mt-2">
                {t('product.safety.importer', {
                  company: company.legalName,
                  address: `${company.street}, ${company.postalCode} ${company.city}`,
                })}
              </p>
            </div>
            {product.documents.length ? (
              <ul className="mt-5 flex flex-col divide-y divide-border border-y border-border">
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
              </ul>
            ) : (
              <p className="mt-2 text-sm text-steel">{t('product.documents.none')}</p>
            )}
          </Section>
        </div>

        {/* ALTERNATIVES */}
        {alternatives.length ? (
          <section className="mt-12 border-t border-border pt-10 md:mt-16 md:pt-12">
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
        <RelatedGuides guides={relatedGuides} className="mt-12 md:mt-16" />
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

/** Detail row: heading on the left, content in one readable column on the right. */
function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid gap-4 border-t border-border py-8 md:py-10 lg:grid-cols-12 lg:gap-12">
      <h2 className="text-xl md:text-2xl lg:col-span-4">{title}</h2>
      <div className="min-w-0 max-w-[46rem] lg:col-span-8">{children}</div>
    </section>
  );
}
