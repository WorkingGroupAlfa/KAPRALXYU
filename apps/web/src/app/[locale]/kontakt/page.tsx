import type { Metadata } from 'next';
import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { getPathname } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { getCompany } from '@/lib/settings';
import { buildAlternates } from '@/lib/seo/alternates';
import { breadcrumbJsonLd } from '@/lib/seo/jsonld';
import { Breadcrumbs } from '@/components/catalog/breadcrumbs';
import { CallbackForm } from '@/components/forms/lead-forms';
import { JsonLd } from '@/components/seo/json-ld';

// ISR: segment config must be a literal (Next.js static analysis).
export const revalidate = 3600;

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'contactPage' });
  return {
    title: t('title'),
    description: t('metaDescription'),
    alternates: buildAlternates('/kontakt', locale),
  };
}

export default async function ContactPage({ params }: Props) {
  const { locale } = await params;

  const company = await getCompany();
  setRequestLocale(locale);
  const t = await getTranslations('contactPage');
  const tf = await getTranslations('footer');
  const tc = await getTranslations('common');
  const crumbs = [
    { name: tc('home'), href: getPathname({ href: '/', locale }) },
    { name: t('title'), href: getPathname({ href: '/kontakt', locale }) },
  ];
  return (
    <div className="container-content page-gap">
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      <Breadcrumbs items={crumbs} />
      <h1 className="mt-4">{t('title')}</h1>
      <p className="mt-3 max-w-[40rem] text-lg text-steel">{t('lead')}</p>
      <div className="mt-8 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <ul className="flex flex-col divide-y divide-border border-y border-border">
            <li className="flex items-start gap-4 py-4">
              <Phone
                className="mt-1 size-5 shrink-0 text-steel"
                aria-hidden="true"
                strokeWidth={1.5}
              />
              <div>
                <a
                  href={company.phoneHref}
                  className="data inline-flex min-h-6 items-center text-xl font-semibold no-underline hover:underline"
                >
                  {company.phone}
                </a>
                <p className="text-sm text-steel">{t('phoneNote')}</p>
              </div>
            </li>
            <li className="flex items-start gap-4 py-4">
              <Mail
                className="mt-1 size-5 shrink-0 text-steel"
                aria-hidden="true"
                strokeWidth={1.5}
              />
              <div>
                <a
                  href={`mailto:${company.email}`}
                  className="inline-flex min-h-6 items-center font-semibold no-underline hover:underline"
                >
                  {company.email}
                </a>
                <p className="text-sm text-steel">{t('emailNote')}</p>
              </div>
            </li>
            <li className="flex items-start gap-4 py-4">
              <Clock
                className="mt-1 size-5 shrink-0 text-steel"
                aria-hidden="true"
                strokeWidth={1.5}
              />
              <div>
                <p className="font-semibold">{tc('phoneHours')}</p>
                <p className="text-sm text-steel">{t('hoursNote')}</p>
              </div>
            </li>
            <li className="flex items-start gap-4 py-4">
              <MapPin
                className="mt-1 size-5 shrink-0 text-steel"
                aria-hidden="true"
                strokeWidth={1.5}
              />
              <address className="not-italic">
                <p className="font-semibold">{company.legalName}</p>
                <p>
                  {company.street}, {company.postalCode} {company.city}
                </p>
                <p className="mt-2 text-sm text-steel">
                  {tf('ico')}: <span className="data">{company.ico}</span>
                  <br />
                  {tf('dic')}: <span className="data">{company.dic}</span>
                  {company.icDph ? (
                    <>
                      <br />
                      {tf('icDph')}: <span className="data">{company.icDph}</span>
                    </>
                  ) : null}
                </p>
                <p className="mt-2 text-sm text-steel">{company.registry}</p>
                <p className="mt-2 text-sm text-steel">
                  {tf('supervisor')}: {company.supervisor}
                </p>
              </address>
            </li>
          </ul>
          {company.phone.includes('X') ? (
            <p className="mt-4 text-sm text-warning">{tf('reviewNotice')}</p>
          ) : null}
        </div>
        <div className="lg:col-span-5 lg:col-start-8">
          <div className="rounded border border-border bg-paper p-4 sm:p-6">
            <h2 className="text-xl">{t('callback.title')}</h2>
            <p className="mb-5 mt-1 text-sm text-steel">{t('callback.lead')}</p>
            <CallbackForm />
          </div>
        </div>
      </div>
    </div>
  );
}
