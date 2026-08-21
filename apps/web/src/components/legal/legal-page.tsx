import type { Metadata } from 'next';
import { getFormatter, getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { Download, Printer } from 'lucide-react';
import type { AppLocale } from '@karpan/shared';
import { Link } from '@/i18n/navigation';
import { COOKIE_REGISTRY } from '@/lib/cookies-registry';
import { getPolicyVersion } from '@/lib/consent/server';
import { getLegalPage, LEGAL_ROUTES, type LegalKey } from '@/lib/legal/queries';
import {
  applyTokens,
  extractToc,
  formatLegalDate,
  splitSlots,
  type LegalChunk,
} from '@/lib/legal/render';
import { buildAlternates } from '@/lib/seo/alternates';
import { getCompany, getSettings } from '@/lib/settings';
import { loadShippingMethods } from '@/lib/checkout/shipping';
import { WITHDRAWAL_FORM_TEXT } from '@/lib/legal/withdrawal-form-text';
import { DataRequestForm } from './data-request-form';

/**
 * Renders one legal page from Page/PageTranslation (template LEGAL) with seller tokens applied,
 * a table of contents built from <h2 id> headings and live slots (cookie table, tariffs, forms).
 * The eight route files under app/[locale]/(legal) are thin wrappers around this component.
 */

const PROSE =
  'legal-prose max-w-[72ch] text-[1.0625rem] leading-relaxed [&_h2]:mb-3 [&_h2]:mt-10 [&_h2]:scroll-mt-24 [&_h3]:mb-2 [&_h3]:mt-6 [&_h3]:scroll-mt-24 [&_li]:mt-1.5 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:mt-4 [&_ul]:list-disc [&_ul]:pl-6 [&_.lead]:text-lg [&_.lead]:text-steel [&_table]:mt-4 [&_table]:w-full [&_table]:text-sm [&_th]:border-b [&_th]:border-border-strong [&_th]:py-2 [&_th]:pr-3 [&_th]:text-left [&_th]:align-bottom [&_td]:border-b [&_td]:border-border [&_td]:py-2 [&_td]:pr-3 [&_td]:align-top [&_.table-wrap]:overflow-x-auto [&_code]:font-data [&_code]:text-[0.9em]';

export async function legalMetadata(pageKey: LegalKey, locale: AppLocale): Promise<Metadata> {
  const page = await getLegalPage(pageKey, locale);
  if (!page) return {};
  const company = await getCompany();
  const tokens = { company, policyVersion: '', updated: '', codFee: '', codMax: '' };
  return {
    title: page.metaTitle ?? page.title,
    description: page.metaDescription ? applyTokens(page.metaDescription, tokens) : undefined,
    alternates: buildAlternates(LEGAL_ROUTES[pageKey], locale),
    robots: page.noIndex ? { index: false, follow: true } : undefined,
  };
}

export async function LegalPage({ pageKey, locale }: { pageKey: LegalKey; locale: AppLocale }) {
  const page = await getLegalPage(pageKey, locale);
  if (!page) notFound();
  const [t, company, policyVersion, settings, format] = await Promise.all([
    getTranslations('legal'),
    getCompany(),
    getPolicyVersion(),
    getSettings(),
    getFormatter(),
  ]);
  const money = (c: number) => format.number(c / 100, 'currency');
  const codFee =
    typeof settings['checkout.codFeeCents'] === 'number'
      ? (settings['checkout.codFeeCents'] as number)
      : Number(process.env.COD_FEE_CENTS ?? 290);
  const codMax =
    typeof settings['checkout.codMaxTotalCents'] === 'number'
      ? (settings['checkout.codMaxTotalCents'] as number)
      : Number(process.env.COD_MAX_TOTAL_CENTS ?? 200_000);
  const updated = formatLegalDate(page.updatedAt, locale);
  const html = applyTokens(page.bodyHtml, {
    company,
    policyVersion,
    updated,
    codFee: money(codFee),
    codMax: money(codMax),
  });
  const toc = extractToc(html);
  const chunks = splitSlots(html);
  const otherKeys = (Object.keys(LEGAL_ROUTES) as LegalKey[]).filter((k) => k !== pageKey);

  return (
    <article className="container-content py-10 md:py-14">
      <header className="max-w-[72ch]">
        <p className="eyebrow font-data text-xs font-medium tracking-[0.08em] text-steel">
          {t('eyebrow')}
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight md:text-4xl">
          {page.title}
        </h1>
        {page.excerpt ? (
          <p className="mt-3 text-lg text-steel">
            {applyTokens(page.excerpt, {
              company,
              policyVersion,
              updated,
              codFee: money(codFee),
              codMax: money(codMax),
            })}
          </p>
        ) : null}
        <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-steel">
          <span>{t('updated', { date: updated })}</span>
          <span aria-hidden="true">·</span>
          <span>{t('version', { version: policyVersion })}</span>
          <span aria-hidden="true">·</span>
          <a
            href={`/api/legal/${pageKey}?locale=${locale}`}
            className="inline-flex min-h-6 items-center font-semibold text-ink"
          >
            {t('downloadPdf')}
          </a>
        </p>
      </header>

      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_260px]">
        <div className="min-w-0">
          {chunks.map((chunk, i) => (
            <Chunk key={i} chunk={chunk} locale={locale} prose={PROSE} />
          ))}
        </div>
        <div className="lg:sticky lg:top-24 lg:self-start">
          {toc.length > 1 ? (
            <nav aria-label={t('toc')} className="rounded border border-border p-4">
              <h2 className="text-sm font-semibold">{t('toc')}</h2>
              <ol className="mt-2 flex flex-col gap-1.5 text-sm">
                {toc.map((item) => (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      className="text-steel no-underline hover:text-ink hover:underline"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          ) : null}
          <div className="mt-4 rounded border border-border p-4">
            <h2 className="text-sm font-semibold">{t('otherDocuments')}</h2>
            <ul className="mt-2 flex flex-col gap-1.5 text-sm">
              {otherKeys.map((k) => (
                <li key={k}>
                  <Link
                    href={LEGAL_ROUTES[k]}
                    className="text-steel no-underline hover:text-ink hover:underline"
                  >
                    {t(`titles.${k}`)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </article>
  );
}

async function Chunk({
  chunk,
  locale,
  prose,
}: {
  chunk: LegalChunk;
  locale: AppLocale;
  prose: string;
}) {
  if (chunk.type === 'html')
    return <div className={prose} dangerouslySetInnerHTML={{ __html: chunk.html }} />;
  switch (chunk.slot) {
    case 'cookieTable':
      return <CookieTable locale={locale} />;
    case 'cmpButton':
      return <CmpButton />;
    case 'shippingTable':
      return <ShippingTable locale={locale} />;
    case 'withdrawalForm':
      return <WithdrawalForm locale={locale} />;
    case 'dataRequestForm':
      return <DataRequestForm />;
    default:
      return null;
  }
}

async function CmpButton() {
  const t = await getTranslations('footer');
  return (
    <p className="mt-4">
      <button
        type="button"
        data-cmp-open
        className="inline-flex h-12 items-center rounded border border-ink bg-paper px-5 font-semibold hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-frost"
      >
        {t('cookieSettings')}
      </button>
    </p>
  );
}

async function CookieTable({ locale }: { locale: AppLocale }) {
  const t = await getTranslations('legal.cookieTable');
  const tc = await getTranslations('consent.categories');
  return (
    // A horizontally scrolling table must be reachable by keyboard (axe: scrollable-region-focusable).
    <div
      className="mt-4 overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-frost"
      tabIndex={0}
      role="region"
      aria-label={t('caption')}
    >
      <table className="w-full text-sm">
        <thead className="text-left text-xs uppercase text-steel">
          <tr>
            <th className="border-b border-border-strong py-2 pr-3">{t('name')}</th>
            <th className="border-b border-border-strong py-2 pr-3">{t('category')}</th>
            <th className="border-b border-border-strong py-2 pr-3">{t('purpose')}</th>
            <th className="border-b border-border-strong py-2 pr-3">{t('provider')}</th>
            <th className="border-b border-border-strong py-2">{t('lifetime')}</th>
          </tr>
        </thead>
        <tbody>
          {COOKIE_REGISTRY.map((c) => (
            <tr key={c.name} className="align-top">
              <td className="border-b border-border py-2 pr-3">
                <span className="data break-all">{c.name}</span>
                <span className="block text-xs text-steel">{c.storage}</span>
              </td>
              <td className="border-b border-border py-2 pr-3">{tc(`${c.category}.label`)}</td>
              <td className="border-b border-border py-2 pr-3">{c.purpose[locale]}</td>
              <td className="border-b border-border py-2 pr-3">
                {c.provider === 'first-party' ? t('firstParty') : c.provider}
              </td>
              <td className="border-b border-border py-2">{c.lifetime}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

async function ShippingTable({ locale }: { locale: AppLocale }) {
  const [t, format, methods] = await Promise.all([
    getTranslations('legal.shippingTable'),
    getFormatter(),
    loadShippingMethods(),
  ]);
  const money = (c: number) => format.number(c / 100, 'currency');
  const pick = (sk: string, en: string, de: string, uk?: string | null) =>
    locale === 'en' ? en : locale === 'de' ? de : locale === 'uk' ? uk?.trim() || en : sk;
  return (
    // A horizontally scrolling table must be reachable by keyboard (axe: scrollable-region-focusable).
    <div
      className="mt-4 overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-frost"
      tabIndex={0}
      role="region"
      aria-label={t('caption')}
    >
      <table className="w-full text-sm">
        <thead className="text-left text-xs uppercase text-steel">
          <tr>
            <th className="border-b border-border-strong py-2 pr-3">{t('method')}</th>
            <th className="border-b border-border-strong py-2 pr-3">{t('price')}</th>
            <th className="border-b border-border-strong py-2 pr-3">{t('freeAbove')}</th>
            <th className="border-b border-border-strong py-2">{t('lead')}</th>
          </tr>
        </thead>
        <tbody>
          {methods.map((m) => {
            const rates = [...m.rates].sort(
              (a, b) => (a.maxWeightGrams ?? Infinity) - (b.maxWeightGrams ?? Infinity),
            );
            return (
              <tr key={m.id} className="align-top">
                <td className="border-b border-border py-2 pr-3">
                  <span className="font-semibold">
                    {pick(m.nameSk, m.nameEn, m.nameDe, m.nameUk)}
                  </span>
                  {m.descriptionSk ? (
                    <span className="block text-xs text-steel">
                      {pick(
                        m.descriptionSk,
                        m.descriptionEn ?? '',
                        m.descriptionDe ?? '',
                        m.descriptionUk,
                      )}
                    </span>
                  ) : null}
                </td>
                <td className="border-b border-border py-2 pr-3">
                  <ul className="flex flex-col gap-0.5">
                    {rates.map((r, i) => (
                      <li key={i} className="data">
                        {r.maxWeightGrams === null
                          ? t('anyWeight')
                          : t('upTo', { kg: Math.round(r.maxWeightGrams / 1000) })}
                        : {r.priceCents === 0 ? t('free') : money(r.priceCents)}
                      </li>
                    ))}
                  </ul>
                </td>
                <td className="border-b border-border py-2 pr-3">
                  {m.freeAboveCents === null ? '—' : money(m.freeAboveCents)}
                </td>
                <td className="border-b border-border py-2">
                  {t('days', { min: m.minLeadDays, max: m.maxLeadDays })}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

async function WithdrawalForm({ locale }: { locale: AppLocale }) {
  const [t, company] = await Promise.all([getTranslations('legal.withdrawalForm'), getCompany()]);
  const f = WITHDRAWAL_FORM_TEXT[locale];
  return (
    <div className="mt-4 rounded border border-border bg-surface p-5">
      <p className="text-sm font-semibold uppercase tracking-wide">{f.heading}</p>
      <p className="mt-1 text-sm text-steel">{f.hint}</p>
      <p className="mt-3">
        <strong>{f.addressee}</strong>
        <br />
        {company.legalName}, {company.street}, {company.postalCode} {company.city}
        <br />
        {company.email}
      </p>
      <p className="mt-3">{f.statement}</p>
      <ul className="mt-3 flex flex-col gap-3">
        {f.fields.map((line) => (
          <li key={line} className="border-b border-dotted border-border-strong pb-1">
            {line}
          </li>
        ))}
        <li className="border-b border-dotted border-border-strong pb-1">{f.signature}</li>
        <li className="border-b border-dotted border-border-strong pb-1">{f.date}</li>
      </ul>
      <p className="mt-3 text-xs text-steel">{f.footnote}</p>
      <div className="mt-4 flex flex-wrap gap-3">
        <a
          href={`/api/withdrawal-form?locale=${locale}`}
          className="inline-flex h-12 items-center gap-2 rounded border border-ink bg-ink px-5 font-semibold text-paper no-underline hover:bg-ink/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-frost"
          download
        >
          <Download className="size-4" aria-hidden="true" strokeWidth={1.5} /> {t('downloadPdf')}
        </a>
        <a
          href={`/api/withdrawal-form?locale=${locale}&inline=1`}
          target="_blank"
          rel="noopener"
          className="inline-flex h-12 items-center gap-2 rounded border border-border-strong bg-paper px-5 font-semibold no-underline hover:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-frost"
        >
          <Printer className="size-4" aria-hidden="true" strokeWidth={1.5} /> {t('print')}
        </a>
      </div>
    </div>
  );
}
