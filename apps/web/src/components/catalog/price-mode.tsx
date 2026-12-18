'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';

/**
 * B2B price display preference: gross (default, consumer law) or net-first.
 * Persisted 1 year in the first-party cookie `terra_price_mode` (a user-requested setting → strictly
 * necessary, no consent needed). Read on the client only, so cached pages stay static; the server
 * always renders gross-first and B2B visitors see the net view right after hydration.
 */
export type PriceMode = 'gross' | 'net';
export const PRICE_MODE_COOKIE = 'terra_price_mode';

interface PriceModeContextValue {
  mode: PriceMode;
  setMode: (m: PriceMode) => void;
}

const PriceModeContext = React.createContext<PriceModeContextValue>({
  mode: 'gross',
  setMode: () => undefined,
});

export function usePriceMode(): PriceModeContextValue {
  return React.useContext(PriceModeContext);
}

function readMode(): PriceMode {
  return document.cookie.includes(`${PRICE_MODE_COOKIE}=net`) ? 'net' : 'gross';
}

/** Mode already read in this tab: no gross → net jump when a language switch remounts the layout. */
let known: PriceMode = 'gross';

export function PriceModeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setModeState] = React.useState<PriceMode>(known);
  React.useEffect(() => {
    known = readMode();
    setModeState(known);
  }, []);
  const setMode = React.useCallback((m: PriceMode) => {
    known = m;
    setModeState(m);
    const secure = location.protocol === 'https:' ? '; Secure' : '';
    document.cookie = `${PRICE_MODE_COOKIE}=${m}; Max-Age=${365 * 86400}; Path=/; SameSite=Lax${secure}`;
  }, []);
  const value = React.useMemo(() => ({ mode, setMode }), [mode, setMode]);
  return <PriceModeContext.Provider value={value}>{children}</PriceModeContext.Provider>;
}

/** Segmented "s DPH / bez DPH" control (topbar). */
export function PriceModeToggle({ className }: { className?: string }) {
  const t = useTranslations('common');
  const { mode, setMode } = usePriceMode();
  const base =
    'h-7 rounded px-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-frost';
  return (
    <div
      role="group"
      aria-label={t('priceMode')}
      className={[
        'inline-flex items-center gap-0.5 rounded border border-border p-0.5',
        className ?? '',
      ].join(' ')}
    >
      <button
        type="button"
        aria-pressed={mode === 'gross'}
        onClick={() => setMode('gross')}
        className={`${base} ${mode === 'gross' ? 'bg-ink text-paper' : 'text-steel hover:text-ink'}`}
      >
        {t('withVat')}
      </button>
      <button
        type="button"
        aria-pressed={mode === 'net'}
        onClick={() => setMode('net')}
        className={`${base} ${mode === 'net' ? 'bg-ink text-paper' : 'text-steel hover:text-ink'}`}
      >
        {t('withoutVat')}
      </button>
    </div>
  );
}
