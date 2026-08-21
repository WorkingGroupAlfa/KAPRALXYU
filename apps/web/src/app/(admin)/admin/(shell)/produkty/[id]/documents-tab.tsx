'use client';

import * as React from 'react';
import { FileCheck2, FileWarning, Trash2, Upload } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import type { ProductDocumentKind } from '@karpan/db';
import type { ProductEditorData } from '@/lib/admin/queries/product-detail';
import type { DbLocale } from '@karpan/shared';
import {
  presignUpload,
  registerProductDocument,
  removeProductDocument,
} from '@/lib/admin/actions/media';

const KINDS: Array<{ kind: ProductDocumentKind; label: string; required: boolean }> = [
  { kind: 'ENERGY_LABEL', label: 'Энергетическая этикетка (ЕС)', required: true },
  { kind: 'DATASHEET', label: 'Информационный лист изделия', required: true },
  { kind: 'DECLARATION_CONFORMITY', label: 'Декларация о соответствии', required: false },
  { kind: 'MANUAL', label: 'Руководство по эксплуатации', required: false },
];
const LOCALES = ['SK', 'EN', 'DE', 'UK'] as const;

/** Compliance PDFs per kind × locale. Energy label + product fiche are publish blockers for labelled categories. */
export function DocumentsTab({
  productId,
  documents,
}: {
  productId: string;
  documents: ProductEditorData['documents'];
}) {
  const router = useRouter();
  const [busy, setBusy] = React.useState<string | null>(null);

  const upload = async (
    kind: ProductDocumentKind,
    locale: DbLocale,
    file: File | undefined,
  ) => {
    if (!file) return;
    if (file.type !== 'application/pdf') {
      toast('Документ должен быть в формате PDF.');
      return;
    }
    setBusy(`${kind}:${locale}`);
    try {
      const signed = await presignUpload({
        productId,
        fileName: `${kind.toLowerCase()}-${locale.toLowerCase()}.pdf`,
        contentType: 'application/pdf',
        purpose: 'document',
      });
      if (!signed.ok || !signed.data) {
        toast(
          signed.ok
            ? 'Хранилище не настроено.'
            : (signed.message ?? 'Не удалось загрузить файл.'),
        );
        return;
      }
      const put = await fetch(signed.data.url, {
        method: 'PUT',
        headers: signed.data.headers,
        body: file,
      });
      if (!put.ok) {
        toast(`Не удалось загрузить файл (${put.status}).`);
        return;
      }
      const reg = await registerProductDocument({
        productId,
        storageKey: signed.data.storageKey,
        sizeBytes: file.size,
        locale,
        kind,
      });
      if (!reg.ok) toast('Не удалось сохранить документ.');
      else toast('Документ загружен');
      router.refresh();
    } finally {
      setBusy(null);
    }
  };

  return (
    <div
      tabIndex={0}
      className="overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-frost"
    >
      <table className="w-full text-sm">
        <thead className="text-left text-xs uppercase text-steel">
          <tr>
            <th className="px-2 py-2">Документ</th>
            {LOCALES.map((l) => (
              <th key={l} className="px-2 py-2">
                {l}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {KINDS.map((k) => (
            <tr key={k.kind} className="border-t border-border">
              <td className="px-2 py-3">
                <span className="font-semibold">{k.label}</span>
                {k.required ? (
                  <span className="ml-2 text-xs text-steel">обязателен для публикации</span>
                ) : null}
              </td>
              {LOCALES.map((l) => {
                const doc = documents.find((d) => d.kind === k.kind && d.locale === l);
                const id = `${k.kind}-${l}`;
                return (
                  <td key={l} className="px-2 py-3 align-top">
                    {doc ? (
                      <div className="flex items-center gap-2">
                        {doc.hasFile ? (
                          <FileCheck2
                            className="size-4 text-success"
                            aria-hidden="true"
                            strokeWidth={1.5}
                          />
                        ) : (
                          <FileWarning
                            className="size-4 text-warning"
                            aria-hidden="true"
                            strokeWidth={1.5}
                          />
                        )}
                        <a
                          href={doc.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs"
                        >
                          {doc.hasFile ? 'PDF' : 'запись без файла'}
                        </a>
                        <button
                          type="button"
                          aria-label="Удалить документ"
                          className="rounded p-1 text-steel hover:text-error"
                          onClick={() =>
                            removeProductDocument(productId, l, k.kind).then(() => router.refresh())
                          }
                        >
                          <Trash2 className="size-4" aria-hidden="true" strokeWidth={1.5} />
                        </button>
                      </div>
                    ) : null}
                    <label
                      htmlFor={id}
                      className="mt-1 inline-flex cursor-pointer items-center gap-1 text-xs font-semibold hover:underline"
                    >
                      <Upload className="size-3.5" aria-hidden="true" strokeWidth={1.5} />{' '}
                      {busy === `${k.kind}:${l}` ? 'Загрузка…' : doc ? 'Заменить' : 'Загрузить PDF'}
                    </label>
                    <input
                      id={id}
                      type="file"
                      accept="application/pdf"
                      className="hidden"
                      onChange={(e) => void upload(k.kind, l, e.target.files?.[0])}
                    />
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
