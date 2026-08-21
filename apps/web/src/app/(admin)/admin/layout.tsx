import type { Metadata, Viewport } from 'next';
import { NextIntlClientProvider } from 'next-intl';
import { Toaster } from 'sonner';
import { fontClassNames } from '@/lib/fonts';
import '../../globals.css';

export const metadata: Metadata = {
  title: { default: 'Karpan Admin', template: '%s · Karpan Admin' },
  robots: { index: false, follow: false, nocache: true },
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

/**
 * Root layout of the admin segment (own <html>, no storefront chrome, never indexed).
 * The admin UI is Russian-only (the storefront stays SK/EN/DE/UK); shared UI primitives (Dialog,
 * Sheet) read `common.*` labels through next-intl, so a minimal Russian `common` namespace is
 * mounted here instead of a storefront message file.
 */
const adminCommon = {
  close: 'Закрыть',
  loading: 'Загрузка…',
  error: 'Произошла ошибка',
  retry: 'Повторить',
  cancel: 'Отмена',
  save: 'Сохранить',
  search: 'Поиск',
} as const;
export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" className={fontClassNames}>
      <body className="min-h-dvh bg-surface text-ink">
        {/* locale stays 'sk' so dates and money keep Slovak business formatting; the copy is Russian */}
        <NextIntlClientProvider
          locale="sk"
          messages={{ common: adminCommon }}
          timeZone="Europe/Bratislava"
        >
          {children}
        </NextIntlClientProvider>
        <Toaster position="bottom-right" toastOptions={{ className: 'font-body' }} />
      </body>
    </html>
  );
}
