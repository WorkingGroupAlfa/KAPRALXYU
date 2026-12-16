import type { Metadata, Viewport } from 'next';
import { hasLocale, NextIntlClientProvider } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { LOCALE_TAGS } from '@karpan/shared';
import { routing, type Locale } from '@/i18n/routing';
import { fontClassNames } from '@/lib/fonts';
import { siteName, siteUrl } from '@/lib/site';
import { BottomBar } from '@/components/layout/bottom-bar';
import { Footer } from '@/components/layout/footer';
import { Header } from '@/components/layout/header';
import type { LocaleBannerMessages } from '@/components/layout/locale-suggest-banner';
import { DeferredIslands } from '@/components/layout/deferred-islands';
import { SkipLink } from '@/components/layout/skip-link';
import { Topbar } from '@/components/layout/topbar';
import { DemoNotice } from '@/components/layout/demo-notice';
import { JsonLd } from '@/components/seo/json-ld';
import { ConsentModeDefault } from '@/components/consent/consent-mode-default';
import { ConsentProvider } from '@/components/consent/consent-provider';
import { PriceModeProvider } from '@/components/catalog/price-mode';
import { getPolicyVersion } from '@/lib/consent/server';
import { getCompany } from '@/lib/settings';
import { organizationJsonLd } from '@/lib/seo/jsonld';
import skMessages from '../../../messages/sk.json';
import enMessages from '../../../messages/en.json';
import deMessages from '../../../messages/de.json';
import ukMessages from '../../../messages/uk.json';
import '../globals.css';

// Render public pages at request time so production builds do not depend on
// PostgreSQL being continuously reachable during Next.js prerendering.
export const dynamic = 'force-dynamic';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: requested } = await params;
  const locale: Locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;
  const t = await getTranslations({ locale, namespace: 'common' });
  return {
    metadataBase: new URL(siteUrl),
    title: { default: `${siteName} — ${t('tagline')}`, template: `%s | ${siteName}` },
    description: t('tagline'),
    applicationName: siteName,
    formatDetection: { telephone: true },
    robots: { index: true, follow: true },
  };
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#ffffff',
};

const bannerMessages: LocaleBannerMessages = {
  sk: skMessages.localeBanner,
  en: enMessages.localeBanner,
  de: deMessages.localeBanner,
  uk: ukMessages.localeBanner,
};

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  // Makes the locale available to next-intl without reading it from request headers.
  setRequestLocale(locale);

  // Policy and company data are cached, but resolved at request time on the demo deployment.
  const [policyVersion, company] = await Promise.all([getPolicyVersion(), getCompany()]);
  const gtmId = process.env.NEXT_PUBLIC_GTM_ID?.trim() || null;
  const phone = { display: company.phone, href: company.phoneHref };

  const languageNames: Record<Locale, string> = {
    sk: skMessages.locales.sk,
    en: enMessages.locales.en,
    de: deMessages.locales.de,
    uk: ukMessages.locales.uk,
  };

  return (
    <html lang={LOCALE_TAGS[locale]} className={fontClassNames} suppressHydrationWarning>
      <head>
        <ConsentModeDefault policyVersion={policyVersion} />
      </head>
      <body className="flex min-h-dvh flex-col">
        <NextIntlClientProvider>
          <ConsentProvider policyVersion={policyVersion} gtmId={gtmId}>
            <PriceModeProvider>
              <SkipLink />
              <DemoNotice />
              <Topbar />
              <Header phone={phone} />
              <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
                {children}
              </main>
              <Footer />
              <BottomBar phone={phone} />
              <JsonLd data={organizationJsonLd(company)} />
              <DeferredIslands bannerMessages={bannerMessages} languageNames={languageNames} />
            </PriceModeProvider>
          </ConsentProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
