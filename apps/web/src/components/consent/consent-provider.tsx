'use client';

import * as React from 'react';
import Script from 'next/script';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { COOKIE_REGISTRY, type CookieCategory } from '@/lib/cookies-registry';
import {
  ACCEPT_ALL,
  CONSENT_COOKIE,
  CONSENT_MAX_AGE_DAYS,
  consentModeSignals,
  isConsentCurrent,
  parseConsent,
  REJECT_ALL,
  serializeConsent,
  type ConsentChoices,
  type ConsentState,
  type OptionalCategory,
} from '@/lib/consent/types';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';

/**
 * Own consent-management platform (no third-party script):
 *  - banner before any non-necessary cookie / third-party request; three equal first-level buttons
 *  - granular toggles per category (NECESSARY locked on), all optional categories OFF by default
 *  - decision → cookie `terra_consent` (12 months, JSON) + ConsentLog via /api/consent
 *  - Google Consent Mode v2 update; GTM container injected only after ANALYTICS or MARKETING consent
 *  - permanent re-entry: any element with `data-cmp-open` (footer link) reopens the dialog
 *  - re-asks when the policy version changes or after 12 months
 * Nothing about consent is read on the server for storefront pages, so ISR stays static.
 */

interface ConsentContextValue {
  state: ConsentState | null;
  choices: ConsentChoices | null;
  open: () => void;
}

const ConsentContext = React.createContext<ConsentContextValue | null>(null);

export function useConsent(): ConsentContextValue {
  const ctx = React.useContext(ConsentContext);
  if (!ctx) throw new Error('useConsent must be used inside <ConsentProvider>');
  return ctx;
}

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

function readCookie(): ConsentState | null {
  const m = document.cookie.match(new RegExp(`(?:^|; )${CONSENT_COOKIE}=([^;]*)`));
  return m?.[1] ? parseConsent(decodeURIComponent(m[1])) : null;
}

function writeCookie(state: ConsentState): void {
  const secure = location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${CONSENT_COOKIE}=${encodeURIComponent(serializeConsent(state))}; Max-Age=${CONSENT_MAX_AGE_DAYS * 86400}; Path=/; SameSite=Lax${secure}`;
}

function pushConsentUpdate(choices: ConsentChoices): void {
  window.dataLayer = window.dataLayer ?? [];
  if (typeof window.gtag !== 'function') {
    window.gtag = function gtag() {
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer?.push(arguments);
    };
  }
  window.gtag('consent', 'update', consentModeSignals(choices));
  window.dispatchEvent(new CustomEvent('terra:consent', { detail: choices }));
}

const OPTIONAL: OptionalCategory[] = ['FUNCTIONAL', 'ANALYTICS', 'MARKETING'];

/**
 * Decision already read in this tab. A language switch remounts the layout on the client; starting
 * from the known decision keeps the banner from flashing up until the cookie is read again.
 */
let known: ConsentState | null = null;

export function ConsentProvider({
  policyVersion,
  gtmId,
  children,
}: {
  policyVersion: string;
  gtmId: string | null;
  children: React.ReactNode;
}) {
  const t = useTranslations('consent');
  const [state, setState] = React.useState<ConsentState | null>(known);
  // null = not read yet (SSR/first paint), false = no valid decision (banner focused), true = decided.
  const [decided, setDecided] = React.useState<boolean | null>(null);
  const [bannerOpen, setBannerOpen] = React.useState(known === null);
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [draft, setDraft] = React.useState<ConsentChoices>(REJECT_ALL);
  const bannerRef = React.useRef<HTMLDivElement>(null);

  // Read the stored decision after mount (never on the server → pages stay static).
  React.useEffect(() => {
    const stored = readCookie();
    if (isConsentCurrent(stored, policyVersion)) {
      known = stored;
      setState(stored);
      setBannerOpen(false);
      setDecided(true);
      pushConsentUpdate(stored.choices);
    } else {
      setBannerOpen(true);
      setDecided(false);
    }
  }, [policyVersion]);

  const decide = React.useCallback(
    (choices: ConsentChoices) => {
      const next: ConsentState = {
        anonId: state?.anonId ?? crypto.randomUUID(),
        policyVersion,
        decidedAt: new Date().toISOString(),
        choices,
      };
      writeCookie(next);
      known = next;
      setState(next);
      setBannerOpen(false);
      setDialogOpen(false);
      pushConsentUpdate(choices);
      void fetch('/api/consent', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ anonId: next.anonId, policyVersion, choices }),
        keepalive: true,
      }).catch(() => undefined);
    },
    [policyVersion, state?.anonId],
  );

  const open = React.useCallback(() => {
    setDraft(state?.choices ?? REJECT_ALL);
    setDialogOpen(true);
  }, [state]);

  // Footer "Nastavenia cookies" and any other `data-cmp-open` trigger.
  React.useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = (e.target as HTMLElement | null)?.closest('[data-cmp-open]');
      if (el) {
        e.preventDefault();
        open();
      }
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [open]);

  // Move focus to the banner when it appears so keyboard/screen-reader users notice it,
  // without trapping them (the page behind stays usable).
  React.useEffect(() => {
    if (decided === false && bannerOpen) bannerRef.current?.focus();
  }, [decided, bannerOpen]);

  const value = React.useMemo<ConsentContextValue>(
    () => ({ state, choices: state?.choices ?? null, open }),
    [state, open],
  );
  const loadGtm = Boolean(gtmId) && Boolean(state?.choices.ANALYTICS || state?.choices.MARKETING);

  return (
    <ConsentContext.Provider value={value}>
      {children}
      {/* Server-rendered so it is visible at first paint; hidden by CSS (html.cmp-decided) for returning visitors. */}
      {bannerOpen && !dialogOpen ? (
        <div
          ref={bannerRef}
          data-cmp-banner
          role="dialog"
          aria-modal="false"
          aria-labelledby="cmp-title"
          aria-describedby="cmp-desc"
          tabIndex={-1}
          className="safe-bottom fixed inset-x-0 bottom-0 z-[60] max-h-[85dvh] overflow-y-auto border-t border-border-strong bg-paper shadow-[0_-8px_24px_rgba(20,24,29,0.12)] focus:outline-none"
        >
          {/* A strip across the bottom: on a laptop it leaves the hero form and its button uncovered.
              Accept and reject stay equal in size and style. */}
          <div className="container-content py-3 lg:flex lg:items-center lg:gap-10 lg:py-4">
            <div className="min-w-0 flex-1">
              <h2 id="cmp-title" className="text-base md:text-lg">
                {t('title')}
              </h2>
              <p id="cmp-desc" className="mt-1 max-w-[80ch] text-sm leading-snug text-steel">
                {t('body')}{' '}
                <Link href="/cookies" className="text-ink">
                  {t('policyLink')}
                </Link>
              </p>
            </div>
            <div className="mt-3 grid shrink-0 grid-cols-2 gap-2 sm:grid-cols-3 lg:mt-0">
              <Button
                variant="secondary"
                className="max-sm:px-2!"
                onClick={() => decide(ACCEPT_ALL)}
              >
                {t('acceptAll')}
              </Button>
              <Button
                variant="secondary"
                className="max-sm:px-2!"
                onClick={() => decide(REJECT_ALL)}
              >
                {t('rejectAll')}
              </Button>
              <Button
                variant="ghost"
                className="col-span-2 underline underline-offset-4 sm:col-span-1"
                onClick={open}
              >
                {t('settings')}
              </Button>
            </div>
          </div>
        </div>
      ) : null}

      <Dialog
        open={dialogOpen}
        onOpenChange={(o) => {
          setDialogOpen(o);
          // Closing the settings without a decision keeps the banner (no implied consent).
          if (!o && !state) setBannerOpen(true);
        }}
        title={t('dialogTitle')}
        description={t('dialogBody')}
        size="md"
        footer={
          <div className="grid w-full grid-cols-1 gap-2 sm:grid-cols-3">
            <Button variant="secondary" onClick={() => decide(REJECT_ALL)}>
              {t('rejectAll')}
            </Button>
            <Button variant="secondary" onClick={() => decide(ACCEPT_ALL)}>
              {t('acceptAll')}
            </Button>
            <Button variant="primary" onClick={() => decide(draft)}>
              {t('saveChoice')}
            </Button>
          </div>
        }
      >
        <ul className="flex flex-col divide-y divide-border">
          <CategoryRow
            category="NECESSARY"
            checked
            locked
            label={t('categories.NECESSARY.label')}
            description={t('categories.NECESSARY.description')}
          />
          {OPTIONAL.map((c) => (
            <CategoryRow
              key={c}
              category={c}
              checked={draft[c]}
              onChange={(v) => setDraft({ ...draft, [c]: v })}
              label={t(`categories.${c}.label`)}
              description={t(`categories.${c}.description`)}
            />
          ))}
        </ul>
        <p className="mt-3 text-xs text-steel">
          {t('version', { version: policyVersion })}{' '}
          <Link href="/cookies" className="text-ink">
            {t('policyLink')}
          </Link>
        </p>
      </Dialog>

      {loadGtm ? (
        <Script
          id="gtm-loader"
          strategy="afterInteractive"
          src={`https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtmId ?? '')}`}
        />
      ) : null}
    </ConsentContext.Provider>
  );
}

function CategoryRow({
  category,
  checked,
  locked = false,
  onChange,
  label,
  description,
}: {
  category: CookieCategory;
  checked: boolean;
  locked?: boolean;
  onChange?: (v: boolean) => void;
  label: string;
  description: string;
}) {
  const t = useTranslations('consent');
  const id = React.useId();
  const [expanded, setExpanded] = React.useState(false);
  const entries = COOKIE_REGISTRY.filter((c) => c.category === category);
  return (
    <li className="py-3">
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <label htmlFor={id} className="block font-semibold">
            {label}
          </label>
          <p className="mt-0.5 text-sm text-steel">{description}</p>
          <button
            type="button"
            className="mt-1 text-xs font-semibold text-steel hover:text-ink"
            aria-expanded={expanded}
            aria-controls={`${id}-list`}
            onClick={() => setExpanded((e) => !e)}
          >
            {expanded ? t('hideList') : t('showList', { count: entries.length })}
          </button>
          {expanded ? (
            <ul id={`${id}-list`} className="mt-2 flex flex-col gap-1 text-xs">
              {entries.length === 0 ? <li className="text-steel">{t('noneInCategory')}</li> : null}
              {entries.map((c) => (
                <li
                  key={c.name}
                  className="grid grid-cols-[1fr_auto] gap-x-3 border-l-2 border-border pl-2"
                >
                  <span className="data break-all">{c.name}</span>
                  <span className="text-steel">
                    {c.provider}, {c.lifetime}
                  </span>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
        <button
          id={id}
          type="button"
          role="switch"
          aria-checked={checked}
          disabled={locked}
          onClick={() => onChange?.(!checked)}
          className={[
            'relative mt-0.5 inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-frost disabled:cursor-not-allowed',
            checked ? 'border-frost bg-frost' : 'border-border-strong bg-surface',
            locked ? 'opacity-70' : '',
          ].join(' ')}
        >
          <span className="sr-only">{locked ? t('alwaysOn') : label}</span>
          <span
            aria-hidden="true"
            className={[
              'inline-block size-5 rounded-full bg-paper transition-transform',
              checked ? 'translate-x-6' : 'translate-x-1',
            ].join(' ')}
          />
        </button>
      </div>
    </li>
  );
}
