import { hasLocale, NextIntlClientProvider } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { clientMessages } from '@/i18n/client-messages';
import { routing } from '@/i18n/routing';

/** Adds the texts of the buy box, gallery and sticky bar to those of the root layout. */
export default async function Layout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const messages = await clientMessages(['product', 'installation', 'stock']);
  return <NextIntlClientProvider messages={messages}>{children}</NextIntlClientProvider>;
}
