/**
 * Consent model shared by the CMP (client), the layout (server) and the log endpoint.
 * The decision lives in the first-party cookie `karpan_consent` (12 months, JSON) — a NECESSARY
 * cookie itself, because it records the refusal as well as the acceptance.
 */
export const CONSENT_COOKIE = 'karpan_consent';
export const CONSENT_MAX_AGE_DAYS = 365;

export const CONSENT_CATEGORIES = ['NECESSARY', 'FUNCTIONAL', 'ANALYTICS', 'MARKETING'] as const;
export type ConsentCategory = (typeof CONSENT_CATEGORIES)[number];
export type OptionalCategory = Exclude<ConsentCategory, 'NECESSARY'>;

export type ConsentChoices = Record<OptionalCategory, boolean>;

export interface ConsentState {
  /** Random id that ties the browser to its ConsentLog rows (never a user id). */
  anonId: string;
  /** Policy version the visitor decided on; a bump re-opens the banner. */
  policyVersion: string;
  /** ISO timestamp of the decision. */
  decidedAt: string;
  choices: ConsentChoices;
}

export const REJECT_ALL: ConsentChoices = { FUNCTIONAL: false, ANALYTICS: false, MARKETING: false };
export const ACCEPT_ALL: ConsentChoices = { FUNCTIONAL: true, ANALYTICS: true, MARKETING: true };

export function parseConsent(raw: string | undefined | null): ConsentState | null {
  if (!raw) return null;
  try {
    const v = JSON.parse(raw) as Partial<ConsentState>;
    if (
      typeof v.anonId !== 'string' ||
      typeof v.policyVersion !== 'string' ||
      typeof v.decidedAt !== 'string' ||
      !v.choices ||
      typeof v.choices !== 'object'
    ) {
      return null;
    }
    const c = v.choices as Partial<ConsentChoices>;
    return {
      anonId: v.anonId,
      policyVersion: v.policyVersion,
      decidedAt: v.decidedAt,
      choices: {
        FUNCTIONAL: c.FUNCTIONAL === true,
        ANALYTICS: c.ANALYTICS === true,
        MARKETING: c.MARKETING === true,
      },
    };
  } catch {
    return null;
  }
}

/** A stored decision is valid for the current policy version and at most 12 months. */
export function isConsentCurrent(
  state: ConsentState | null,
  policyVersion: string,
  now = Date.now(),
): state is ConsentState {
  if (!state) return false;
  if (state.policyVersion !== policyVersion) return false;
  const decided = Date.parse(state.decidedAt);
  if (Number.isNaN(decided)) return false;
  return now - decided < CONSENT_MAX_AGE_DAYS * 24 * 60 * 60 * 1000;
}

export function serializeConsent(state: ConsentState): string {
  return JSON.stringify(state);
}

/** Google Consent Mode v2 signals derived from the visitor's choices (all denied by default). */
export function consentModeSignals(
  choices: ConsentChoices | null,
): Record<
  | 'ad_storage'
  | 'analytics_storage'
  | 'ad_user_data'
  | 'ad_personalization'
  | 'functionality_storage'
  | 'personalization_storage'
  | 'security_storage',
  'granted' | 'denied'
> {
  const analytics = choices?.ANALYTICS ? 'granted' : 'denied';
  const marketing = choices?.MARKETING ? 'granted' : 'denied';
  const functional = choices?.FUNCTIONAL ? 'granted' : 'denied';
  return {
    ad_storage: marketing,
    ad_user_data: marketing,
    ad_personalization: marketing,
    analytics_storage: analytics,
    functionality_storage: functional,
    personalization_storage: functional,
    security_storage: 'granted',
  };
}
