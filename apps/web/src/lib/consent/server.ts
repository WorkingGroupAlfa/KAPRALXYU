import 'server-only';
import { cookies } from 'next/headers';
import { getSettings } from '@/lib/settings';
import { CONSENT_COOKIE, isConsentCurrent, parseConsent, type ConsentState } from './types';

/** Current policy version: admin Setting `policy.version`, else env, else a build constant. */
export async function getPolicyVersion(): Promise<string> {
  const s = await getSettings();
  const v = s['policy.version'];
  if (typeof v === 'string' && v.trim()) return v.trim();
  return process.env.NEXT_PUBLIC_POLICY_VERSION ?? '2026-08';
}

/** Server-side view of the visitor's consent (null = banner must be shown, nothing optional loads). */
export async function getConsent(): Promise<{ policyVersion: string; state: ConsentState | null }> {
  const policyVersion = await getPolicyVersion();
  const jar = await cookies();
  const state = parseConsent(jar.get(CONSENT_COOKIE)?.value);
  return { policyVersion, state: isConsentCurrent(state, policyVersion) ? state : null };
}
