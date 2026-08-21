'use client';

import * as React from 'react';
import { Download, FileText } from 'lucide-react';
import { useFormatter, useTranslations } from 'next-intl';
import type { EnergyClass } from '@karpan/db';
import { cn } from '@/lib/cn';
import { Badge } from '@/components/ui/badge';
import { Dialog } from '@/components/ui/dialog';
import type { DocumentDto } from '@/lib/catalog/products';

const CLASS_LABEL: Record<EnergyClass, string> = {
  APPP: 'A+++',
  APP: 'A++',
  AP: 'A+',
  A: 'A',
  B: 'B',
  C: 'C',
  D: 'D',
  E: 'E',
  F: 'F',
  G: 'G',
};
const SCALE: EnergyClass[] = ['APPP', 'APP', 'AP', 'A', 'B', 'C', 'D'];

/** Regulated EU label colours (Reg. 626/2011 scale) — the one place outside the axis where colour is semantic. */
const LABEL_COLOURS: Record<EnergyClass, string> = {
  APPP: '#00A651',
  APP: '#4CB848',
  AP: '#BFD730',
  A: '#FFF200',
  B: '#FDB913',
  C: '#F37021',
  D: '#ED1C24',
  E: '#ED1C24',
  F: '#ED1C24',
  G: '#ED1C24',
};

export function energyClassLabel(cls: EnergyClass): string {
  return CLASS_LABEL[cls];
}

/** Compact badge for listing cards (non-interactive). */
export function EnergyClassBadge({
  cooling,
  heating,
  className,
}: {
  cooling: EnergyClass | null;
  heating?: EnergyClass | null;
  className?: string;
}) {
  if (!cooling && !heating) return null;
  return (
    <Badge variant="outline" data className={cn('gap-1.5', className)}>
      {cooling ? <span>{CLASS_LABEL[cooling]}</span> : null}
      {cooling && heating ? <span className="text-steel">/</span> : null}
      {heating ? <span>{CLASS_LABEL[heating]}</span> : null}
    </Badge>
  );
}

/**
 * Product-page label: class next to the price (with scale range), click opens the EU label
 * with the product information sheet download — required before purchase for distance sales.
 */
export function EnergyLabel({
  productName,
  cooling,
  heating,
  scaleTop,
  scaleBottom,
  seer,
  scop,
  documents,
}: {
  productName: string;
  cooling: EnergyClass | null;
  heating: EnergyClass | null;
  scaleTop: EnergyClass | null;
  scaleBottom: EnergyClass | null;
  seer: number | null;
  scop: number | null;
  documents: DocumentDto[];
}) {
  const t = useTranslations('energy');
  const format = useFormatter();
  const decimal = (n: number) =>
    format.number(n, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const [open, setOpen] = React.useState(false);
  const label = documents.find((d) => d.kind === 'ENERGY_LABEL');
  const fiche = documents.find((d) => d.kind === 'DATASHEET');
  const top = scaleTop ?? 'APPP';
  const bottom = scaleBottom ?? 'D';
  const scale = SCALE.slice(SCALE.indexOf(top), SCALE.indexOf(bottom) + 1);
  if (!cooling && !heating) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex h-9 items-center gap-2 rounded border border-border-strong bg-paper px-2.5 text-sm hover:border-ink"
        aria-haspopup="dialog"
        aria-expanded={open}
      >
        <span className="data font-medium">
          {cooling ? CLASS_LABEL[cooling] : null}
          {cooling && heating ? <span className="text-steel"> / </span> : null}
          {heating ? CLASS_LABEL[heating] : null}
        </span>
        <span className="text-steel">
          {t('scale', { top: CLASS_LABEL[top], bottom: CLASS_LABEL[bottom] })}
        </span>
      </button>

      <Dialog
        open={open}
        onOpenChange={setOpen}
        title={t('title')}
        description={productName}
        size="sm"
      >
        <div className="flex flex-col gap-5">
          <ol className="flex flex-col gap-1" aria-label={t('scaleLabel')}>
            {scale.map((cls, index) => {
              const width = 40 + index * (60 / Math.max(1, scale.length - 1));
              const isCooling = cls === cooling;
              const isHeating = cls === heating;
              return (
                <li key={cls} className="flex items-center gap-3">
                  <span
                    className="data flex h-7 items-center rounded-r px-2 text-sm font-semibold text-ink"
                    style={{ width: `${width}%`, background: LABEL_COLOURS[cls] }}
                  >
                    {CLASS_LABEL[cls]}
                  </span>
                  {isCooling || isHeating ? (
                    <span className="data text-xs text-steel">
                      {[isCooling ? t('cooling') : null, isHeating ? t('heating') : null]
                        .filter(Boolean)
                        .join(' · ')}
                    </span>
                  ) : null}
                </li>
              );
            })}
          </ol>
          <dl className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
            {seer !== null ? (
              <>
                <dt className="text-steel">SEER</dt>
                <dd className="data">{decimal(seer)}</dd>
              </>
            ) : null}
            {scop !== null ? (
              <>
                <dt className="text-steel">SCOP</dt>
                <dd className="data">{decimal(scop)}</dd>
              </>
            ) : null}
          </dl>
          <ul className="flex flex-col gap-2 border-t border-border pt-4">
            <li>
              <DocLink doc={label} label={t('labelPdf')} missing={t('missing')} />
            </li>
            <li>
              <DocLink doc={fiche} label={t('fichePdf')} missing={t('missing')} />
            </li>
          </ul>
        </div>
      </Dialog>
    </>
  );
}

function DocLink({
  doc,
  label,
  missing,
}: {
  doc: DocumentDto | undefined;
  label: string;
  missing: string;
}) {
  if (!doc || !doc.hasFile) {
    return (
      <span className="flex items-center gap-2 text-sm text-steel">
        <FileText className="size-4" aria-hidden="true" strokeWidth={1.5} />
        {label} — {missing}
      </span>
    );
  }
  return (
    <a
      href={doc.url}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center gap-2 text-sm font-semibold no-underline hover:underline"
    >
      <Download className="size-4" aria-hidden="true" strokeWidth={1.5} />
      {label} (PDF)
    </a>
  );
}
