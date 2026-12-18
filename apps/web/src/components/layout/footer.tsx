import { Mail, Phone } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { getCompany } from '@/lib/settings';
import { Logo } from './logo';

/**
 * Footer: seller identification required by Slovak law and the DSA, legal pages,
 * the permanent cookie-settings entry point and the ODR link.
 */
export async function Footer() {
  const t = await getTranslations();
  const company = await getCompany();
  const hasPlaceholderCompanyData = company.phone.includes('X');
  const year = new Date().getFullYear();

  const legalLinks = [
    { href: '/obchodne-podmienky', label: t('footer.terms') },
    { href: '/ochrana-osobnych-udajov', label: t('footer.privacy') },
    { href: '/reklamacny-poriadok', label: t('footer.complaints') },
    { href: '/doprava-a-platba', label: t('footer.shipping') },
    { href: '/odstupenie-od-zmluvy', label: t('footer.withdrawal') },
    { href: '/cookies', label: t('footer.cookies') },
    { href: '/vyhlasenie-o-pristupnosti', label: t('footer.accessibility') },
    { href: '/riesenie-sporov', label: t('footer.odr') },
  ] as const;

  return (
    <footer className="mt-auto border-t border-border bg-surface pb-[calc(3.5rem+env(safe-area-inset-bottom))] md:pb-0">
      <div className="container-content grid gap-10 py-12 md:grid-cols-12 md:gap-6 md:py-14">
        <div className="md:col-span-4">
          <Logo siteName={t('common.siteName')} />
          <p className="mt-4 max-w-sm text-sm text-steel">{t('common.tagline')}</p>
          <div className="mt-6 flex flex-col gap-2 text-sm">
            <a
              href={company.phoneHref}
              className="inline-flex min-h-6 items-center gap-2 no-underline hover:underline"
            >
              <Phone className="size-4 text-steel" aria-hidden="true" strokeWidth={1.5} />
              <span className="data font-semibold">{company.phone}</span>
            </a>
            <p className="-mt-2 pl-6 text-steel">{t('common.phoneHours')}</p>
            <a
              href={`mailto:${company.email}`}
              className="inline-flex min-h-6 items-center gap-2 no-underline hover:underline"
            >
              <Mail className="size-4 text-steel" aria-hidden="true" strokeWidth={1.5} />
              {company.email}
            </a>
          </div>
        </div>

        <div className="md:col-span-4">
          <h2 className="mb-4 font-body text-base tracking-normal">{t('footer.legal')}</h2>
          <ul className="grid grid-cols-2 gap-x-4 text-sm leading-snug md:grid-cols-1">
            {legalLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="inline-flex min-h-10 items-center no-underline hover:underline md:min-h-8"
                >
                  {link.label}
                </Link>
              </li>
            ))}
            <li>
              {/* Permanent consent-withdrawal entry point (opens the CMP dialog, phase 5). */}
              <button
                type="button"
                data-cmp-open
                className="inline-flex min-h-10 items-center rounded text-left md:min-h-8 no-underline hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-frost"
              >
                {t('footer.cookieSettings')}
              </button>
            </li>
          </ul>
        </div>

        <div className="md:col-span-4">
          <h2 className="mb-4 font-body text-base tracking-normal">{t('footer.company')}</h2>
          <address className="flex flex-col gap-1 text-sm not-italic text-ink">
            <span className="font-semibold">{company.legalName}</span>
            <span>
              {company.street}, {company.postalCode} {company.city}
            </span>
            <span>
              {t('footer.ico')}: <span className="data">{company.ico}</span>
            </span>
            <span>
              {t('footer.dic')}: <span className="data">{company.dic}</span>
            </span>
            {company.icDph ? (
              <span>
                {t('footer.icDph')}: <span className="data">{company.icDph}</span>
              </span>
            ) : null}
            <span className="mt-2 text-steel">
              {t('footer.registry')}: {company.registry}
            </span>
            <span className="text-steel">
              {t('footer.supervisor')}: {company.supervisor}
            </span>
          </address>
          {hasPlaceholderCompanyData ? (
            <p className="mt-3 rounded border border-warning/40 bg-warning-tint px-3 py-2 text-xs text-warning">
              {t('footer.reviewNotice')}
            </p>
          ) : null}
        </div>
      </div>
      <div className="border-t border-border">
        <div className="container-content flex flex-col gap-2 py-4 text-xs text-steel md:flex-row md:items-center md:justify-between">
          <span>
            {/* The message ends the name with a full stop; "s. r. o." already has one. */}
            {t('footer.copyright', { year, company: company.legalName.replace(/\.$/, '') })}
          </span>
          <a
            href={company.odrUrl}
            rel="noopener noreferrer"
            target="_blank"
            className="inline-flex min-h-6 items-center no-underline hover:underline"
          >
            ec.europa.eu/consumers/odr
          </a>
        </div>
      </div>
    </footer>
  );
}
