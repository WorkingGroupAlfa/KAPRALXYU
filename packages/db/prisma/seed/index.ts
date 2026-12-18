import argon2 from 'argon2';
import { PrismaClient, type Locale, type Prisma } from '@prisma/client';
import { brands } from './data/brands.js';
import { categories } from './data/categories.js';
import { settings, shippingMethods, vatRates } from './data/commerce.js';
import { guides, landingFacets } from './data/guides.js';
import { legalPages } from './data/legal.js';
import { categoryContent } from './data/category-content.js';
import { categoryContentExtra, categoryContentExtraSk } from './data/category-content-extra.js';
import { catalogProducts } from './data/products-catalog.js';
import { otherProducts } from './data/products-other.js';
import type { L10n, SeedProduct } from './types.js';

/**
 * Idempotent seed: every entity is upserted on its natural key, so the script can run
 * repeatedly (dev resets, CI) without duplicating rows. Order matters only for foreign keys.
 */
// The demo snapshot builder (prisma/demo/build-snapshot.ts) injects a PGlite-backed client.
const injected = (globalThis as { __seedPrisma?: PrismaClient }).__seedPrisma;
const prisma = injected ?? new PrismaClient();
// German was removed from the site: no DE rows are written (the DB enum still has DE).
const LOCALES = ['sk', 'en', 'uk'] as const;
const toDb = (l: (typeof LOCALES)[number]): Locale => l.toUpperCase() as Locale;

/** Neutral 4:3 placeholder used as blurDataUrl until real assets are uploaded. */
const BLUR_PLACEHOLDER =
  'data:image/svg+xml;base64,' +
  Buffer.from(
    '<svg xmlns="http://www.w3.org/2000/svg" width="8" height="6"><rect width="8" height="6" fill="#f2f4f6"/></svg>',
  ).toString('base64');

function l10nValue(value: L10n | string | number): L10n {
  if (typeof value === 'object') return value;
  const s = String(value);
  return { sk: s, en: s, de: s };
}

async function seedCategories(): Promise<Map<string, string>> {
  const ids = new Map<string, string>();
  // Parents first (they precede children in the data file).
  for (const c of categories) {
    const parentId = c.parentSlug ? ids.get(c.parentSlug) : undefined;
    if (c.parentSlug && !parentId)
      throw new Error(`Category ${c.slug}: parent ${c.parentSlug} must be defined earlier`);
    const category = await prisma.category.upsert({
      where: { slug: c.slug },
      create: {
        slug: c.slug,
        parentId: parentId ?? null,
        sortOrder: c.sortOrder,
        iconKey: c.iconKey,
        thermalPosition: c.thermalPosition,
        isActive: true,
      },
      update: {
        parentId: parentId ?? null,
        sortOrder: c.sortOrder,
        iconKey: c.iconKey,
        thermalPosition: c.thermalPosition,
      },
    });
    ids.set(c.slug, category.id);
    const extra = categoryContent[c.slug];
    const more = categoryContentExtra[c.slug];
    for (const l of LOCALES) {
      const t = { ...c.translations[l], ...(extra ? extra[l] : {}) };
      if (more) {
        t.introHtml = (t.introHtml ?? '') + more[l].introExtra;
        t.seoFooterHtml = (t.seoFooterHtml ?? '') + more[l].seoExtra;
      }
      const skMore = l === 'sk' ? categoryContentExtraSk[c.slug] : undefined;
      if (skMore) {
        t.introHtml = (t.introHtml ?? '') + skMore.intro;
        t.seoFooterHtml = (t.seoFooterHtml ?? '') + skMore.seo;
      }
      await prisma.categoryTranslation.upsert({
        where: { categoryId_locale: { categoryId: category.id, locale: toDb(l) } },
        create: { categoryId: category.id, locale: toDb(l), ...t },
        update: { ...t },
      });
    }
    const faq = c.faq ?? extra?.faq;
    // FAQ is seeded only when the category has none yet (admin-edited FAQ is never wiped).
    const hasFaq = (await prisma.faqItem.count({ where: { categoryId: category.id } })) > 0;
    if (faq && !hasFaq) {
      let sortOrder = 0;
      for (const item of faq) {
        for (const l of LOCALES) {
          await prisma.faqItem.create({
            data: {
              categoryId: category.id,
              locale: toDb(l),
              // `uk` is optional in the seed data: fall back to English until translated
              question: item.question[l] ?? item.question.en,
              answer: item.answer[l] ?? item.answer.en,
              sortOrder,
            },
          });
        }
        sortOrder += 1;
      }
    }
  }
  return ids;
}

async function seedBrands(): Promise<Map<string, string>> {
  const ids = new Map<string, string>();
  for (const b of brands) {
    const brand = await prisma.brand.upsert({
      where: { slug: b.slug },
      create: {
        slug: b.slug,
        websiteUrl: b.websiteUrl,
        warrantyMonthsDefault: b.warrantyMonthsDefault,
        manufacturerName: b.manufacturerName,
        manufacturerAddress: b.manufacturerAddress,
        manufacturerEmail: b.manufacturerEmail,
        euResponsibleName: b.euResponsibleName,
        euResponsibleAddress: b.euResponsibleAddress,
        euResponsibleEmail: b.euResponsibleEmail,
      },
      update: {
        websiteUrl: b.websiteUrl,
        warrantyMonthsDefault: b.warrantyMonthsDefault,
        manufacturerName: b.manufacturerName,
        manufacturerAddress: b.manufacturerAddress,
        manufacturerEmail: b.manufacturerEmail,
        euResponsibleName: b.euResponsibleName,
        euResponsibleAddress: b.euResponsibleAddress,
        euResponsibleEmail: b.euResponsibleEmail,
      },
    });
    ids.set(b.slug, brand.id);
    for (const l of LOCALES) {
      await prisma.brandTranslation.upsert({
        where: { brandId_locale: { brandId: brand.id, locale: toDb(l) } },
        create: { brandId: brand.id, locale: toDb(l), ...b.translations[l] },
        update: { ...b.translations[l] },
      });
    }
  }
  return ids;
}

async function upsertMedia(
  storageKey: string,
  data: Omit<Prisma.MediaUncheckedCreateInput, 'storageKey'>,
): Promise<string> {
  const media = await prisma.media.upsert({
    where: { storageKey },
    create: { storageKey, ...data },
    update: data,
  });
  return media.id;
}

async function seedProduct(
  p: SeedProduct,
  categoryIds: Map<string, string>,
  brandIds: Map<string, string>,
): Promise<string> {
  const categoryId = categoryIds.get(p.categorySlug);
  if (!categoryId) throw new Error(`Product ${p.sku}: unknown category ${p.categorySlug}`);
  const brandId = p.brandSlug ? brandIds.get(p.brandSlug) : undefined;
  if (p.brandSlug && !brandId) throw new Error(`Product ${p.sku}: unknown brand ${p.brandSlug}`);

  const skuKey = p.sku.toLowerCase();
  const img = p.media.main.image;
  // A real photo is stored with its public path as storageKey (served by the web app from /public).
  const mainMediaId = await upsertMedia(img ? `${img.src}#${skuKey}` : `products/${skuKey}/main.jpg`, {
    mimeType: img?.mimeType ?? 'image/jpeg',
    width: img?.width ?? 1200,
    height: img?.height ?? 900,
    blurDataUrl: img ? null : BLUR_PLACEHOLDER,
    altSk: p.media.main.alt.sk,
    altUk: p.media.main.alt.uk ?? p.media.main.alt.en,
    altEn: p.media.main.alt.en,
    altDe: p.media.main.alt.de,
    sizeBytes: img?.sizeBytes ?? 0, // 0 = ASSET REQUIRED — see ASSETS-NEEDED.md
  });

  const base = {
    type: p.type,
    brandId: brandId ?? null,
    categoryId,
    primaryMediaId: mainMediaId,
    weightGrams: p.weightGrams ?? null,
    lengthMm: p.dimensionsMm?.length ?? null,
    widthMm: p.dimensionsMm?.width ?? null,
    heightMm: p.dimensionsMm?.height ?? null,
    fulfillmentKind: p.fulfillmentKind,
    stockPolicy: p.stockPolicy ?? 'TRACKED',
    warrantyMonths: p.warrantyMonths,
    requiresCertifiedInstall: p.requiresCertifiedInstall,
    energyClassCooling: p.energy?.cooling ?? null,
    energyClassHeating: p.energy?.heating ?? null,
    energyScaleTop: p.energy?.scaleTop ?? null,
    energyScaleBottom: p.energy?.scaleBottom ?? null,
    seer: p.energy?.seer ?? null,
    scop: p.energy?.scop ?? null,
    coolingCapacityKw: p.capacity?.coolingKw ?? null,
    heatingCapacityKw: p.capacity?.heatingKw ?? null,
    noiseIndoorDb: p.noise?.indoorDb ?? null,
    noiseOutdoorDb: p.noise?.outdoorDb ?? null,
    refrigerantType: p.refrigerant?.type ?? null,
    refrigerantChargeKg: p.refrigerant?.chargeKg ?? null,
    refrigerantGwp: p.refrigerant?.gwp ?? null,
    operatingTempMinC: p.operatingTemp?.minC ?? null,
    operatingTempMaxC: p.operatingTemp?.maxC ?? null,
    recommendedAreaMinM2: p.capacity?.areaMinM2 ?? null,
    recommendedAreaMaxM2: p.capacity?.areaMaxM2 ?? null,
    isInverter: p.isInverter ?? null,
    hasWifi: p.hasWifi ?? null,
    isFeatured: p.isFeatured ?? false,
  } satisfies Omit<Prisma.ProductUncheckedCreateInput, 'sku'>;

  const product = await prisma.product.upsert({
    where: { sku: p.sku },
    create: { sku: p.sku, ...base, status: 'ACTIVE', publishedAt: new Date() },
    update: base,
  });

  for (const l of LOCALES) {
    const t = p.translations[l];
    await prisma.productTranslation.upsert({
      where: { productId_locale: { productId: product.id, locale: toDb(l) } },
      create: { productId: product.id, locale: toDb(l), ...t },
      update: { ...t },
    });
  }

  // Attributes: replace the whole set so removed keys disappear.
  await prisma.productAttribute.deleteMany({ where: { productId: product.id } });
  await prisma.productAttribute.createMany({
    data: p.attributes.map((a, index) => {
      const v = l10nValue(a.value);
      return {
        productId: product.id,
        groupKey: a.groupKey,
        attrKey: a.attrKey,
        unit: a.unit ?? null,
        valueSk: v.sk,
        valueEn: v.en,
        valueDe: v.de,
        // data values (units, model codes) are language-neutral → fall back to English
        valueUk: v.uk ?? v.en,
        sortOrder: index,
      };
    }),
  });

  for (const v of p.variants) {
    const variant = await prisma.productVariant.upsert({
      where: { sku: v.sku },
      create: {
        productId: product.id,
        sku: v.sku,
        priceCents: v.priceCents,
        compareAtPriceCents: v.compareAtPriceCents ?? null,
        costCents: v.costCents ?? null,
        vatRateBp: v.vatRateBp ?? 2300,
        recyclingFeeCents: v.recyclingFeeCents ?? null,
        barcode: v.barcode ?? null,
        isDefault: v.isDefault ?? false,
      },
      update: {
        priceCents: v.priceCents,
        compareAtPriceCents: v.compareAtPriceCents ?? null,
        costCents: v.costCents ?? null,
        vatRateBp: v.vatRateBp ?? 2300,
        recyclingFeeCents: v.recyclingFeeCents ?? null,
        barcode: v.barcode ?? null,
        isDefault: v.isDefault ?? false,
      },
    });
    // Price history (lowest-price-in-30-days rule): record the seeded price when it differs from the last entry.
    const lastPrice = await prisma.priceHistory.findFirst({
      where: { variantId: variant.id },
      orderBy: { validFrom: 'desc' },
    });
    if (!lastPrice || lastPrice.priceCents !== variant.priceCents)
      await prisma.priceHistory.create({
        data: { variantId: variant.id, priceCents: variant.priceCents },
      });
    await prisma.inventory.upsert({
      where: { variantId: variant.id },
      create: {
        variantId: variant.id,
        quantityOnHand: v.inventory.quantityOnHand,
        reorderPoint: v.inventory.reorderPoint ?? 0,
        leadTimeDays: v.inventory.leadTimeDays ?? 2,
      },
      // Never overwrite live stock on re-seed; only reorder point and lead time.
      update: {
        reorderPoint: v.inventory.reorderPoint ?? 0,
        leadTimeDays: v.inventory.leadTimeDays ?? 2,
      },
    });
    if (v.options) {
      for (const o of v.options) {
        await prisma.variantOptionValue.upsert({
          where: { variantId_optionKey: { variantId: variant.id, optionKey: o.optionKey } },
          create: {
            variantId: variant.id,
            optionKey: o.optionKey,
            valueSk: o.value.sk,
            valueEn: o.value.en,
            valueDe: o.value.de,
            valueUk: o.value.uk ?? o.value.en,
          },
          update: {
            valueSk: o.value.sk,
            valueEn: o.value.en,
            valueDe: o.value.de,
            valueUk: o.value.uk ?? o.value.en,
          },
        });
      }
    }
  }

  // Media rows: main image + gallery placeholders.
  await prisma.productMedia.upsert({
    where: { productId_mediaId: { productId: product.id, mediaId: mainMediaId } },
    create: { productId: product.id, mediaId: mainMediaId, kind: 'IMAGE', sortOrder: 0 },
    update: { kind: 'IMAGE', sortOrder: 0 },
  });
  for (let i = 1; i <= (p.media.gallery ?? 0); i += 1) {
    const mediaId = await upsertMedia(`products/${skuKey}/gallery-${i}.jpg`, {
      mimeType: 'image/jpeg',
      width: 1200,
      height: 900,
      blurDataUrl: BLUR_PLACEHOLDER,
      altSk: `${p.translations.sk.name} — pohľad ${i}`,
      altEn: `${p.translations.en.name} — view ${i}`,
      altDe: `${p.translations.de.name} — Ansicht ${i}`,
      altUk: `${p.translations.uk.name} — вигляд ${i}`,
      sizeBytes: 0,
    });
    await prisma.productMedia.upsert({
      where: { productId_mediaId: { productId: product.id, mediaId } },
      create: { productId: product.id, mediaId, kind: 'GALLERY', sortOrder: i },
      update: { kind: 'GALLERY', sortOrder: i },
    });
  }

  for (const [i, view] of (p.media.galleryImages ?? []).entries()) {
    const mediaId = await upsertMedia(`${view.src}#${skuKey}`, {
      mimeType: view.mimeType,
      width: view.width,
      height: view.height,
      blurDataUrl: null,
      altSk: `${p.translations.sk.name} — pohľad ${i + 2}`,
      altEn: `${p.translations.en.name} — view ${i + 2}`,
      altDe: `${p.translations.de.name} — Ansicht ${i + 2}`,
      altUk: `${p.translations.uk.name} — вигляд ${i + 2}`,
      sizeBytes: view.sizeBytes,
    });
    await prisma.productMedia.upsert({
      where: { productId_mediaId: { productId: product.id, mediaId } },
      create: { productId: product.id, mediaId, kind: 'GALLERY', sortOrder: i + 1 },
      update: { kind: 'GALLERY', sortOrder: i + 1 },
    });
  }

  // Compliance documents (energy label, product fiche, DoC, manual) — placeholder PDFs per locale.
  for (const kind of p.documents ?? []) {
    for (const l of LOCALES) {
      const mediaId = await upsertMedia(`documents/${skuKey}/${kind.toLowerCase()}-${l}.pdf`, {
        mimeType: 'application/pdf',
        altSk: `${p.translations.sk.name} — ${kind}`,
        altEn: `${p.translations.en.name} — ${kind}`,
        altDe: `${p.translations.de.name} — ${kind}`,
        altUk: `${p.translations.uk.name} — ${kind}`,
        sizeBytes: 0,
      });
      await prisma.productDocument.upsert({
        where: { productId_locale_kind: { productId: product.id, locale: toDb(l), kind } },
        create: { productId: product.id, locale: toDb(l), kind, mediaId },
        update: { mediaId },
      });
    }
  }

  return product.id;
}

async function seedRelations(
  products: SeedProduct[],
  productIds: Map<string, string>,
): Promise<void> {
  for (const p of products) {
    const productId = productIds.get(p.sku);
    if (!productId) continue;
    await prisma.productRelation.deleteMany({ where: { productId } });
    let sortOrder = 0;
    for (const r of p.relations ?? []) {
      const relatedProductId = productIds.get(r.sku);
      if (!relatedProductId)
        throw new Error(`Product ${p.sku}: relation target ${r.sku} not seeded`);
      await prisma.productRelation.create({
        data: { productId, relatedProductId, kind: r.kind, sortOrder },
      });
      sortOrder += 1;
    }
  }
  // Alternatives: every 3.5 kW-class wall unit is an alternative of the others.
  const midClass = products.filter(
    (p) =>
      p.capacity?.coolingKw &&
      p.capacity.coolingKw >= 3.4 &&
      p.capacity.coolingKw <= 3.5 &&
      p.categorySlug === 'nastenne-klimatizacie',
  );
  for (const a of midClass) {
    for (const b of midClass) {
      if (a.sku === b.sku) continue;
      const productId = productIds.get(a.sku);
      const relatedProductId = productIds.get(b.sku);
      if (!productId || !relatedProductId) continue;
      await prisma.productRelation.upsert({
        where: {
          productId_relatedProductId_kind: { productId, relatedProductId, kind: 'ALTERNATIVE' },
        },
        create: { productId, relatedProductId, kind: 'ALTERNATIVE', sortOrder: 100 },
        update: {},
      });
    }
  }
}

async function seedCommerce(): Promise<void> {
  for (const r of vatRates) {
    await prisma.vatRate.upsert({
      where: {
        countryCode_kind_validFrom: {
          countryCode: r.countryCode,
          kind: r.kind,
          validFrom: r.validFrom,
        },
      },
      create: r,
      update: { rateBp: r.rateBp },
    });
  }
  for (const m of shippingMethods) {
    const method = await prisma.shippingMethod.upsert({
      where: { key: m.key },
      create: {
        key: m.key,
        fulfillmentKind: m.fulfillmentKind,
        nameSk: m.name.sk,
        nameEn: m.name.en,
        nameDe: m.name.de,
        nameUk: m.name.uk ?? m.name.en,
        descriptionSk: m.description.sk,
        descriptionEn: m.description.en,
        descriptionDe: m.description.de,
        descriptionUk: m.description.uk ?? m.description.en,
        freeAboveCents: m.freeAboveCents ?? null,
        minLeadDays: m.minLeadDays,
        maxLeadDays: m.maxLeadDays,
        sortOrder: m.sortOrder,
      },
      update: {
        nameSk: m.name.sk,
        nameEn: m.name.en,
        nameDe: m.name.de,
        nameUk: m.name.uk ?? m.name.en,
        descriptionSk: m.description.sk,
        descriptionEn: m.description.en,
        descriptionDe: m.description.de,
        descriptionUk: m.description.uk ?? m.description.en,
        freeAboveCents: m.freeAboveCents ?? null,
        minLeadDays: m.minLeadDays,
        maxLeadDays: m.maxLeadDays,
        sortOrder: m.sortOrder,
      },
    });
    await prisma.shippingRate.deleteMany({ where: { shippingMethodId: method.id } });
    await prisma.shippingRate.createMany({
      data: m.rates.map((r) => ({
        shippingMethodId: method.id,
        countryCode: 'SK',
        maxWeightGrams: r.maxWeightGrams,
        priceCents: r.priceCents,
      })),
    });
  }
  // Settings are defaults: created when missing, never overwriting values edited in admin.
  for (const s of settings) {
    await prisma.setting.upsert({
      where: { key: s.key },
      create: { key: s.key, value: s.value as Prisma.InputJsonValue },
      update: {},
    });
  }
}

async function seedContent(categoryIds: Map<string, string>): Promise<void> {
  // Legal pages: create when missing, but never overwrite texts the admin has edited in Obsah.
  for (const lp of legalPages) {
    const page = await prisma.page.upsert({
      where: { key: lp.key },
      create: { key: lp.key, template: 'LEGAL', isActive: true, publishedAt: new Date() },
      update: {},
    });
    for (const l of LOCALES) {
      const t = lp.translations[l];
      const existing = await prisma.pageTranslation.findUnique({
        where: { pageId_locale: { pageId: page.id, locale: toDb(l) } },
        select: { id: true },
      });
      if (!existing) {
        await prisma.pageTranslation.create({ data: { pageId: page.id, locale: toDb(l), ...t } });
      }
    }
  }
  for (const g of guides) {
    const page = await prisma.page.upsert({
      where: { key: g.key },
      create: {
        key: g.key,
        template: 'GUIDE',
        relatedCategoryKey: g.relatedCategoryKey,
        publishedAt: g.publishedAt,
        isActive: true,
      },
      update: { relatedCategoryKey: g.relatedCategoryKey, publishedAt: g.publishedAt },
    });
    for (const l of LOCALES) {
      const t = g.translations[l];
      await prisma.pageTranslation.upsert({
        where: { pageId_locale: { pageId: page.id, locale: toDb(l) } },
        create: { pageId: page.id, locale: toDb(l), ...t },
        update: { ...t },
      });
    }
    const hasPageFaq = (await prisma.faqItem.count({ where: { pageId: page.id } })) > 0;
    let sortOrder = 0;
    for (const item of hasPageFaq ? [] : (g.faq ?? [])) {
      for (const l of LOCALES) {
        await prisma.faqItem.create({
          data: {
            pageId: page.id,
            locale: toDb(l),
            question: item.question[l] ?? item.question.en,
            answer: item.answer[l] ?? item.answer.en,
            sortOrder,
          },
        });
      }
      sortOrder += 1;
    }
  }
  for (const f of landingFacets) {
    const categoryId = categoryIds.get(f.categoryKey);
    if (!categoryId) throw new Error(`LandingFacet: unknown category ${f.categoryKey}`);
    const facet = await prisma.landingFacet.upsert({
      where: { categoryId_facetQuery: { categoryId, facetQuery: f.facetQuery } },
      create: { categoryId, facetQuery: f.facetQuery, isActive: true },
      update: { isActive: true },
    });
    for (const l of LOCALES) {
      const t = f.translations[l];
      await prisma.landingFacetTranslation.upsert({
        where: { landingFacetId_locale: { landingFacetId: facet.id, locale: toDb(l) } },
        create: { landingFacetId: facet.id, locale: toDb(l), ...t },
        update: { ...t },
      });
    }
  }
}

/** First OWNER account (only when no admin exists) — credentials from ENV, hashed with argon2id. */
async function seedAdmin(): Promise<void> {
  const count = await prisma.adminUser.count();
  if (count > 0) return;
  const email = process.env.ADMIN_SEED_EMAIL ?? 'admin@terraenergia.sk';
  const password = process.env.ADMIN_SEED_PASSWORD ?? 'ChangeMe-Terra Energia-2026!';
  await prisma.adminUser.create({
    data: {
      email,
      passwordHash: await argon2.hash(password, { type: argon2.argon2id }),
      displayName: 'Owner',
      role: 'OWNER',
      isActive: true,
    },
  });
  console.log(`Seeded OWNER admin ${email} (change the password after first login).`);
}

async function main(): Promise<void> {
  const startedAt = Date.now();
  const categoryIds = await seedCategories();
  const brandIds = await seedBrands();
  const products = [...catalogProducts, ...otherProducts];
  const productIds = new Map<string, string>();
  for (const p of products) {
    productIds.set(p.sku, await seedProduct(p, categoryIds, brandIds));
  }
  await seedRelations(products, productIds);
  await seedCommerce();
  await seedContent(categoryIds);
  await seedAdmin();
  console.log(
    `Seed complete in ${Date.now() - startedAt} ms: ${categoryIds.size} categories, ${brandIds.size} brands, ${productIds.size} products, ${shippingMethods.length} shipping methods, ${guides.length} guides.`,
  );
}

export const seeded = main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
    throw error;
  })
  .finally(async () => {
    if (!injected) await prisma.$disconnect();
  });
