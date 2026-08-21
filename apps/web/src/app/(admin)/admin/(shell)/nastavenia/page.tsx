import { requireAdmin } from '@/lib/admin/session';
import { prisma } from '@/lib/db';
import { company } from '@/lib/company';
import { COOKIE_REGISTRY } from '@/lib/cookies-registry';
import { Card, PageHeader } from '@/components/admin/ui';
import {
  CompanyForm,
  NumericSettingsForm,
  PolicyVersionForm,
  ShippingMethodsForm,
  VatRatesForm,
} from './settings-forms';

export const dynamic = 'force-dynamic';

const KEYS = [
  'checkout.codFeeCents',
  'checkout.codMaxTotalCents',
  'checkout.reservationTtlMinutes',
  'installation.baseCents',
  'installation.includedPipeLengthM',
  'installation.extraMetreCents',
  'installation.materialsCents',
  'installation.extraMetreMaterialCents',
  'installation.floorSurchargeCents',
  'installation.floorSurchargeFrom',
  'installation.condensatePumpCents',
] as const;
const DEFAULTS: Record<(typeof KEYS)[number], number> = {
  'checkout.codFeeCents': 290,
  'checkout.codMaxTotalCents': 200_000,
  'checkout.reservationTtlMinutes': 30,
  'installation.baseCents': 32_000,
  'installation.includedPipeLengthM': 3,
  'installation.extraMetreCents': 2_500,
  'installation.materialsCents': 9_500,
  'installation.extraMetreMaterialCents': 1_500,
  'installation.floorSurchargeCents': 9_000,
  'installation.floorSurchargeFrom': 3,
  'installation.condensatePumpCents': 12_000,
};

export default async function SettingsPage() {
  await requireAdmin('settings.edit');
  const [settings, methods, vatRates] = await Promise.all([
    prisma.setting.findMany(),
    prisma.shippingMethod.findMany({
      include: { rates: { orderBy: { maxWeightGrams: 'asc' } } },
      orderBy: { sortOrder: 'asc' },
    }),
    prisma.vatRate.findMany({
      orderBy: [{ countryCode: 'asc' }, { kind: 'asc' }, { validFrom: 'desc' }],
    }),
  ]);
  const map = new Map(settings.map((s) => [s.key, s.value]));
  const companyValue = (map.get('company') as Record<string, string> | undefined) ?? {
    legalName: company.legalName,
    street: company.street,
    postalCode: company.postalCode,
    city: company.city,
    ico: company.ico,
    dic: company.dic,
    icDph: company.icDph,
    registry: company.registry,
    phone: company.phone,
    email: company.email,
    iban: process.env.BANK_IBAN ?? '',
    bic: process.env.BANK_BIC ?? '',
    serviceRegion: company.serviceRegion,
    supervisor: company.supervisor,
  };
  const numeric = Object.fromEntries(
    KEYS.map((k) => [k, typeof map.get(k) === 'number' ? (map.get(k) as number) : DEFAULTS[k]]),
  ) as Record<(typeof KEYS)[number], number>;
  const policyVersion =
    (map.get('policy.version') as string | undefined) ??
    process.env.NEXT_PUBLIC_POLICY_VERSION ??
    '2026-08';

  return (
    <>
      <PageHeader
        title="Настройки"
        description="Данные компании, доставка, платежи, НДС, версия политики и реестр cookies. Изменения появятся на сайте в течение минуты."
      />
      <div className="grid gap-6 xl:grid-cols-2 [&>*]:min-w-0">
        <Card title="Продавец (счета, футер, письма)">
          <CompanyForm initial={companyValue as never} />
        </Card>
        <Card title="Оформление заказа и прайс монтажа">
          <NumericSettingsForm initial={numeric} />
        </Card>
        <Card title="Способы доставки и тарифы" className="xl:col-span-2">
          <ShippingMethodsForm
            methods={methods.map((m) => ({
              id: m.id,
              key: m.key,
              fulfillmentKind: m.fulfillmentKind,
              nameSk: m.nameSk,
              nameEn: m.nameEn,
              nameDe: m.nameDe,
              nameUk: m.nameUk,
              descriptionSk: m.descriptionSk ?? '',
              descriptionEn: m.descriptionEn ?? '',
              descriptionDe: m.descriptionDe ?? '',
              descriptionUk: m.descriptionUk ?? '',
              freeAboveCents: m.freeAboveCents,
              minLeadDays: m.minLeadDays,
              maxLeadDays: m.maxLeadDays,
              isActive: m.isActive,
              sortOrder: m.sortOrder,
              rates: m.rates.map((r) => ({
                maxWeightGrams: r.maxWeightGrams,
                priceCents: r.priceCents,
              })),
            }))}
          />
        </Card>
        <Card title="Ставки НДС (OSS)">
          <VatRatesForm
            rates={vatRates.map((r) => ({
              countryCode: r.countryCode,
              kind: r.kind,
              rateBp: r.rateBp,
              validFrom: r.validFrom.toISOString().slice(0, 10),
            }))}
          />
        </Card>
        <Card title="Версия политики (cookies / GDPR)">
          <PolicyVersionForm initial={policyVersion} />
        </Card>
        <Card title="Реестр cookies (формирует таблицу в политике)" className="xl:col-span-2">
          <div
            tabIndex={0}
            className="overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-frost"
          >
            <table className="w-full text-sm">
              <thead className="text-left text-xs uppercase text-steel">
                <tr>
                  <th className="py-1 pr-3">Название</th>
                  <th className="py-1 pr-3">Категория</th>
                  <th className="py-1 pr-3">Поставщик</th>
                  <th className="py-1 pr-3">Срок жизни</th>
                  <th className="py-1">Назначение</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {COOKIE_REGISTRY.map((c) => (
                  <tr key={c.name}>
                    <td className="data py-1.5 pr-3">{c.name}</td>
                    <td className="py-1.5 pr-3">{c.category}</td>
                    <td className="py-1.5 pr-3">{c.provider}</td>
                    <td className="py-1.5 pr-3">{c.lifetime}</td>
                    <td className="py-1.5 text-steel">{c.purpose.sk}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-xs text-steel">
            Источник: apps/web/src/lib/cookies-registry.ts — изменяется разработчиком при добавлении сервиса.
          </p>
        </Card>
      </div>
    </>
  );
}
