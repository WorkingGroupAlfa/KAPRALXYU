/**
 * Slovak company lookup by IČO via the public RPO API of the Statistical Office
 * (GET https://api.statistics.sk/rpo/v1/search?identifier={ico}, JSON, no key required).
 * Best effort: 4 s timeout; any network/shape problem yields `checked: false` so the checkout
 * simply lets the customer type the data. DIČ / IČ DPH are not published by RPO and stay empty.
 * Results are cached in memory for 24 h per process.
 */
export interface CompanyLookupResult {
  found: boolean;
  /** false when the registry was not queried (not configured / unreachable). */
  checked: boolean;
  companyName?: string;
  street?: string;
  streetNo?: string;
  city?: string;
  postalCode?: string;
  dic?: string;
  icDph?: string;
}

const RPO_BASE = 'https://api.statistics.sk/rpo/v1/search';
const TIMEOUT_MS = 4000;
const CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const cache = new Map<string, { result: CompanyLookupResult; expiresAt: number }>();

interface RpoDated {
  validFrom?: string | null;
  validTo?: string | null;
}
interface RpoName extends RpoDated {
  value?: string;
}
interface RpoAddress extends RpoDated {
  formatedAddress?: string;
  street?: string;
  regNumber?: number | string | null;
  buildingNumber?: string | number | null;
  postalCodes?: string[];
  municipality?: { value?: string };
}
interface RpoEntity {
  fullNames?: RpoName[];
  addresses?: RpoAddress[];
}
interface RpoSearchResponse {
  results?: RpoEntity[];
}

const current = <T extends RpoDated>(rows: T[] | undefined): T | undefined =>
  rows?.find((r) => !r.validTo) ?? rows?.[0];

export async function lookupCompanyByIco(
  ico: string,
  fetchImpl: typeof fetch = fetch,
): Promise<CompanyLookupResult> {
  if (!/^\d{8}$/.test(ico)) return { found: false, checked: true };
  const cached = cache.get(ico);
  if (cached && cached.expiresAt > Date.now()) return cached.result;
  try {
    const res = await fetchImpl(`${RPO_BASE}?identifier=${ico}`, {
      headers: { accept: 'application/json' },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (res.status === 404 || res.status === 400) return { found: false, checked: true };
    if (!res.ok) return { found: false, checked: false };
    const body = (await res.json()) as RpoSearchResponse;
    const entity = body.results?.[0];
    if (!entity) {
      const miss: CompanyLookupResult = { found: false, checked: true };
      cache.set(ico, { result: miss, expiresAt: Date.now() + CACHE_TTL_MS });
      return miss;
    }
    const name = current(entity.fullNames)?.value?.trim();
    const addr = current(entity.addresses);
    // RPO: regNumber = súpisné číslo, buildingNumber = orientačné číslo; 0/empty means "none".
    const streetNo = [addr?.regNumber, addr?.buildingNumber]
      .filter((v) => v !== null && v !== undefined && String(v).trim() !== '' && String(v) !== '0')
      .map(String)
      .join('/');
    const result: CompanyLookupResult = {
      found: Boolean(name),
      checked: true,
      companyName: name,
      street: addr?.street?.trim() || addr?.municipality?.value?.trim() || undefined,
      streetNo: streetNo || undefined,
      city: addr?.municipality?.value?.trim() || undefined,
      postalCode: addr?.postalCodes?.[0]?.replace(/^(\d{3})(\d{2})$/, '$1 $2') || undefined,
    };
    cache.set(ico, { result, expiresAt: Date.now() + CACHE_TTL_MS });
    return result;
  } catch {
    return { found: false, checked: false };
  }
}
