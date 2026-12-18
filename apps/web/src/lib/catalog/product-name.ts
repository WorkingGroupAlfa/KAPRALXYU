import type { UnitKind } from './products';

/** Manufacturer codes inside a name: "FTXA35CW + RXA35A", "AR70F12C1AWNEU + AR70F12C1AWXEU". */
const MODEL_CODE = /\b\d?[A-Z]{2,}[A-Z0-9/-]*\d[A-Z0-9/-]*(?:\s*\+\s*[A-Z0-9/-]{4,})*/g;
const REFRIGERANT = /\bR(?:32|290|410A|454B|454C)\b/;

const upperFirst = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export interface NameParts {
  /** Null when the name carries no series (outdoor multi-split units, accessories). */
  title: string | null;
  /** Unit type after the dash: "vnútorná jednotka pre multisplit". */
  note: string | null;
  model: string | null;
  refrigerant: string | null;
}

/**
 * "Daikin Stylish R32 biela FTXA35CW, 3,4 kW — vnútorná jednotka pre multisplit" → title "Stylish
 * biela", note, model codes, refrigerant. Brand and capacity are shown separately.
 */
export function splitName(name: string, brand: string | null): NameParts {
  const refrigerant = REFRIGERANT.exec(name)?.[0] ?? null;
  const [head = '', ...rest] = name.split(/\s+—\s+/);
  const note = rest.length > 0 ? upperFirst(rest.join(' — ')) : null;
  // The longest match: "AR35 R32 AR12TXHQASINEU + AR12TXHQASIXEU" → the order codes, not the series.
  const model =
    (head.match(MODEL_CODE) ?? []).sort((a, b) => b.length - a.length)[0]?.trim() ?? null;
  let title = head.replace(/,?\s*\d+(?:[.,]\d+)?\s*(?:kW|кВт)(?=\s|$)/i, ' ');
  if (model) title = title.replace(model, ' ').replace(REFRIGERANT, ' ');
  if (brand && title.toLowerCase().startsWith(`${brand.toLowerCase()} `))
    title = title.slice(brand.length);
  title = title
    .replace(/\bSeries\b/, ' ')
    .replace(/\s+/g, ' ')
    .replace(/\s+,/g, ',')
    .replace(/^[\s,–-]+|[\s,–-]+$/g, '');
  if (title.length >= 3) return { title: upperFirst(title), note, model, refrigerant };
  if (note) return { title: null, note, model, refrigerant };
  return { title: name, note: null, model: null, refrigerant };
}

/**
 * Approximate room size for a complete set, from the store's own rule of thumb (100 W of cooling per
 * m² at normal ceiling height, see the category texts and BASE_W_PER_M2 in shared/sizing). Always
 * worded as approximate. Single multi-split units get none: the whole system has to be designed.
 */
export function approxRoomM2(p: { unitKind: UnitKind | null; coolingKw: number | null }) {
  return p.unitKind === 'set' && p.coolingKw ? Math.round(p.coolingKw * 10) : null;
}
