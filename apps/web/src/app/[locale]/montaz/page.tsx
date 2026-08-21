import type { Metadata } from 'next';
import { getFormatter, getTranslations, setRequestLocale } from 'next-intl/server';
import { getPathname } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { buildAlternates } from '@/lib/seo/alternates';
import { breadcrumbJsonLd, faqJsonLd } from '@/lib/seo/jsonld';
import { getInstallationTariff } from '@/lib/settings';
import { Breadcrumbs } from '@/components/catalog/breadcrumbs';
import { FaqAccordion } from '@/components/catalog/faq-accordion';
import { SiteVisitForm } from '@/components/forms/lead-forms';
import { SlovakiaMap } from '@/components/home/slovakia-map';
import { JsonLd } from '@/components/seo/json-ld';
import { Table, TableScroll, TBody, Td, Th, THead, Tr } from '@/components/ui/table';

// ISR: segment config must be a literal (Next.js static analysis).
export const revalidate = 3600;

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'installationPage' });
  return {
    title: t('metaTitle'),
    description: t('metaDescription'),
    alternates: buildAlternates('/montaz', locale),
  };
}

export default async function InstallationPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('installationPage');
  const th = await getTranslations('home.installation');
  const tc = await getTranslations('common');
  const format = await getFormatter();
  const tariff = await getInstallationTariff();
  const money = (c: number) => format.number(c / 100, 'currency');
  const crumbs = [
    { name: tc('home'), href: getPathname({ href: '/', locale }) },
    { name: t('title'), href: getPathname({ href: '/montaz', locale }) },
  ];
  const faq = (['1', '2', '3', '4'] as const).map((k) => ({
    question: t(`faq.${k}.q`),
    answer: t(`faq.${k}.a`),
  }));
  const priceRows = [
    {
      label: t('prices.base', { metres: tariff.includedPipeLengthM }),
      value: money(tariff.baseCents),
    },
    { label: t('prices.materials'), value: money(tariff.materialsCents) },
    {
      label: t('prices.extraMetre'),
      value: `${money(tariff.extraMetreCents + tariff.extraMetreMaterialCents)} / m`,
    },
    {
      label: t('prices.floor', { floor: tariff.floorSurchargeFrom }),
      value: money(tariff.floorSurchargeCents),
    },
    { label: t('prices.pump'), value: money(tariff.condensatePumpCents) },
  ];

  return (
    <div className="container-content py-8 md:py-12">
      <JsonLd data={[breadcrumbJsonLd(crumbs), faqJsonLd(faq)]} />
      <Breadcrumbs items={crumbs} />
      <div className="mt-4 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <h1>{t('title')}</h1>
          <p className="mt-4 max-w-[40rem] text-lg text-steel">{t('lead')}</p>
          <div className="mt-8 max-w-[68ch] rounded border border-border bg-surface p-5">
            <p>{t('fgas')}</p>
          </div>
          <h2 className="mt-12">{t('howTitle')}</h2>
          <ol className="mt-4 flex max-w-[46rem] flex-col divide-y divide-border border-y border-border">
            {(['1', '2', '3', '4'] as const).map((step, index) => (
              <li key={step} className="flex gap-5 py-4">
                <span
                  className="data w-8 shrink-0 text-lg font-medium text-steel"
                  aria-hidden="true"
                >
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div>
                  <p className="font-semibold">{th(`steps.${step}`)}</p>
                  <p className="mt-1 text-sm text-steel">{t(`stepDetails.${step}`)}</p>
                </div>
              </li>
            ))}
          </ol>
          <h2 className="mt-12">{t('pricesTitle')}</h2>
          <p className="mt-2 max-w-[46rem] text-steel">{t('pricesLead')}</p>
          <TableScroll className="mt-4 max-w-[46rem]">
            <Table>
              <THead>
                <Tr>
                  <Th>{t('prices.item')}</Th>
                  <Th numeric>{t('prices.price')}</Th>
                </Tr>
              </THead>
              <TBody>
                {priceRows.map((row) => (
                  <Tr key={row.label}>
                    <Td>{row.label}</Td>
                    <Td numeric>{row.value}</Td>
                  </Tr>
                ))}
              </TBody>
            </Table>
          </TableScroll>
          <p className="mt-2 text-sm text-steel">{t('pricesNote')}</p>
          <div className="mt-12 max-w-[46rem]">
            <FaqAccordion items={faq} title={t('faqTitle')} />
          </div>
        </div>
        <aside className="lg:col-span-5">
          <div className="rounded border border-border p-5 lg:sticky lg:top-24">
            <h2 className="text-xl">{t('form.title')}</h2>
            <p className="mb-5 mt-1 text-sm text-steel">{t('form.lead')}</p>
            <SiteVisitForm />
          </div>
          <SlovakiaMap caption={th('mapCaption')} className="mt-8" />
        </aside>
      </div>
    </div>
  );
}
