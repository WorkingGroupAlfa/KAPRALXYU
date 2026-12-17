import { unstable_cache } from '@/lib/data-cache';
import { DEFAULT_INSTALLATION_TARIFF, type InstallationTariff } from '@karpan/shared';
import { prisma } from '@/lib/db';
import { company as companyDefaults } from '@/lib/company';
import { cacheTags, REVALIDATE_SECONDS } from '@/lib/cache';

/** Reads Setting rows with a typed fallback; cached under `settings`. */
export const getSettings = unstable_cache(
  async () => {
    const rows = await prisma.setting.findMany();
    return Object.fromEntries(rows.map((r) => [r.key, r.value])) as Record<string, unknown>;
  },
  ['settings'],
  { revalidate: REVALIDATE_SECONDS, tags: [cacheTags.settings] },
);

function int(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isInteger(value) ? value : fallback;
}

export async function getInstallationTariff(): Promise<InstallationTariff> {
  const s = await getSettings();
  const d = DEFAULT_INSTALLATION_TARIFF;
  return {
    baseCents: int(s['installation.baseCents'], d.baseCents),
    includedPipeLengthM: int(s['installation.includedPipeLengthM'], d.includedPipeLengthM),
    extraMetreCents: int(s['installation.extraMetreCents'], d.extraMetreCents),
    materialsCents: int(s['installation.materialsCents'], d.materialsCents),
    extraMetreMaterialCents: int(
      s['installation.extraMetreMaterialCents'],
      d.extraMetreMaterialCents,
    ),
    floorSurchargeCents: int(s['installation.floorSurchargeCents'], d.floorSurchargeCents),
    floorSurchargeFrom: int(s['installation.floorSurchargeFrom'], d.floorSurchargeFrom),
    condensatePumpCents: int(s['installation.condensatePumpCents'], d.condensatePumpCents),
  };
}

/** Mutable-string view of the seller identity (code defaults are `as const`). */
export type CompanyInfo = {
  -readonly [K in keyof typeof companyDefaults]: (typeof companyDefaults)[K] extends string
    ? string
    : (typeof companyDefaults)[K];
};

/**
 * Seller identity: Setting("company") filled in the admin overrides the code defaults
 * (which carry REVIEW: company data placeholders). Used by footer, checkout, proforma, JSON-LD.
 */
export async function getCompany(): Promise<CompanyInfo> {
  const s = await getSettings();
  const raw = s['company'];
  if (!raw || typeof raw !== 'object') return companyDefaults;
  const o = raw as Record<string, unknown>;
  const str = (key: string, fallback: string): string => {
    const v = o[key];
    return typeof v === 'string' && v.trim() ? v.trim() : fallback;
  };
  const phone = str('phone', companyDefaults.phone);
  return {
    ...companyDefaults,
    legalName: str('legalName', companyDefaults.legalName),
    street: str('street', companyDefaults.street),
    city: str('city', companyDefaults.city),
    postalCode: str('postalCode', companyDefaults.postalCode),
    ico: str('ico', companyDefaults.ico),
    dic: str('dic', companyDefaults.dic),
    icDph: str('icDph', companyDefaults.icDph),
    registry: str('registry', companyDefaults.registry),
    phone,
    phoneHref: `tel:${phone.replace(/[^+\d]/g, '')}`,
    email: str('email', companyDefaults.email),
    serviceRegion: str('serviceRegion', companyDefaults.serviceRegion),
    supervisor: str('supervisor', companyDefaults.supervisor),
  };
}
