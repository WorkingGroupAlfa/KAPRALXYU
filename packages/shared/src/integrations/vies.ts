/**
 * EU VAT number validation via the VIES REST API
 * (GET https://ec.europa.eu/taxation_customs/vies/rest-api/ms/{country}/vat/{number}).
 * Best effort: a 4 s timeout, network/5xx errors and VIES "MS_UNAVAILABLE" answers yield
 * `checked: false` — callers must treat that as "unknown", never as "invalid" (the checkout then
 * simply prices with VAT). Positive results are cached in memory for 24 h per process.
 */
export interface VatValidationResult {
  valid: boolean;
  /** false when the service was not called/reachable — callers must not treat this as "invalid". */
  checked: boolean;
  name?: string;
  address?: string;
  checkedAt?: Date;
}

const VIES_BASE = 'https://ec.europa.eu/taxation_customs/vies/rest-api/ms';
const TIMEOUT_MS = 4000;
const CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const cache = new Map<string, { result: VatValidationResult; expiresAt: number }>();

interface ViesResponse {
  isValid?: boolean;
  name?: string;
  address?: string;
  userError?: string; // "VALID" | "INVALID" | "MS_UNAVAILABLE" | "MS_MAX_CONCURRENT_REQ" | ...
  requestDate?: string;
}

export function normalizeVatId(vatId: string): string {
  return vatId.replace(/[\s.-]/g, '').toUpperCase();
}

export async function validateVatNumber(
  vatId: string,
  fetchImpl: typeof fetch = fetch,
): Promise<VatValidationResult> {
  const normalized = normalizeVatId(vatId);
  if (!/^[A-Z]{2}[A-Z0-9]{2,12}$/.test(normalized)) return { valid: false, checked: true };
  const country = normalized.slice(0, 2) === 'GR' ? 'EL' : normalized.slice(0, 2);
  const number = normalized.slice(2);

  const cached = cache.get(normalized);
  if (cached && cached.expiresAt > Date.now()) return cached.result;

  try {
    const res = await fetchImpl(`${VIES_BASE}/${country}/vat/${encodeURIComponent(number)}`, {
      headers: { accept: 'application/json' },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) return { valid: false, checked: false };
    const body = (await res.json()) as ViesResponse;
    if (body.userError && body.userError !== 'VALID' && body.userError !== 'INVALID')
      return { valid: false, checked: false }; // member state unavailable, throttled, …
    const result: VatValidationResult = {
      valid: body.isValid === true,
      checked: true,
      name: body.name && body.name !== '---' ? body.name : undefined,
      address:
        body.address && body.address !== '---'
          ? body.address.replace(/\s+/g, ' ').trim()
          : undefined,
      checkedAt: new Date(),
    };
    if (result.valid) cache.set(normalized, { result, expiresAt: Date.now() + CACHE_TTL_MS });
    return result;
  } catch {
    return { valid: false, checked: false };
  }
}
