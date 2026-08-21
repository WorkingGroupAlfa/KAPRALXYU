'use client';

import * as React from 'react';
import { ImageIcon, Star, Trash2, Upload } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import type { ProductEditorData } from '@/lib/admin/queries/product-detail';
import {
  presignUpload,
  registerProductMedia,
  setPrimaryMedia,
  unlinkProductMedia,
} from '@/lib/admin/actions/media';
import { Button } from '@/components/ui/button';

/**
 * Photo upload: browser reads dimensions + makes a 16 px blur placeholder, PUTs the file to a
 * presigned URL, then registers the Media row. Alt texts are editable per locale on registration.
 */
export function MediaTab({
  productId,
  media,
}: {
  productId: string;
  media: ProductEditorData['media'];
}) {
  const router = useRouter();
  const [busy, setBusy] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const upload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setBusy(true);
    for (const file of Array.from(files)) {
      try {
        const signed = await presignUpload({
          productId,
          fileName: file.name,
          contentType: file.type,
          purpose: 'image',
        });
        if (!signed.ok || !signed.data) {
          toast(
            signed.ok
              ? 'Хранилище не настроено.'
              : (signed.message ?? 'Не удалось загрузить файл.'),
          );
          break;
        }
        const put = await fetch(signed.data.url, {
          method: 'PUT',
          headers: signed.data.headers,
          body: file,
        });
        if (!put.ok) {
          toast(`Не удалось загрузить в хранилище (${put.status}).`);
          break;
        }
        const meta = await readImageMeta(file);
        const alt =
          window.prompt(
            'Альтернативный текст (SK) — опишите, что на фотографии:',
            file.name.replace(/\.[a-z0-9]+$/i, ''),
          ) ?? '';
        const reg = await registerProductMedia({
          productId,
          storageKey: signed.data.storageKey,
          mimeType: file.type,
          sizeBytes: file.size,
          width: meta?.width ?? null,
          height: meta?.height ?? null,
          blurDataUrl: meta?.blur ?? null,
          alt: { sk: alt, en: alt, de: alt, uk: alt },
          kind: media.length === 0 ? 'IMAGE' : 'GALLERY',
          setPrimary: media.length === 0,
        });
        if (!reg.ok) toast('Не удалось сохранить запись медиафайла.');
      } catch (e) {
        toast(e instanceof Error ? e.message : 'Не удалось загрузить файл.');
      }
    }
    setBusy(false);
    if (inputRef.current) inputRef.current.value = '';
    router.refresh();
  };

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          multiple
          className="hidden"
          id="media-upload"
          onChange={(e) => void upload(e.target.files)}
        />
        <Button
          type="button"
          variant="secondary"
          size="sm"
          loading={busy}
          onClick={() => inputRef.current?.click()}
        >
          <Upload className="size-4" aria-hidden="true" strokeWidth={1.5} /> Загрузить фотографии
        </Button>
        <span className="text-xs text-steel">
          JPG/PNG/WebP/AVIF, идеально 1600 × 1200 px на белом фоне. Первая фотография станет главной.
        </span>
      </div>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {media.map((m) => (
          <li key={m.mediaId} className="rounded border border-border p-2">
            <div className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded bg-surface">
              {m.hasFile ? (
                // eslint-disable-next-line @next/next/no-img-element -- admin preview of arbitrary remote storage; no optimisation needed
                <img src={m.url} alt={m.alt} className="h-full w-full object-contain" />
              ) : (
                <div className="flex flex-col items-center gap-1 text-xs text-steel">
                  <ImageIcon className="size-6" aria-hidden="true" strokeWidth={1.5} />
                  файла нет в хранилище
                </div>
              )}
            </div>
            <p className="data mt-2 truncate text-xs text-steel" title={m.storageKey}>
              {m.storageKey.split('/').pop()}
            </p>
            <div className="mt-2 flex items-center gap-2">
              {m.isPrimary ? (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-frost-strong">
                  <Star className="size-3.5" aria-hidden="true" strokeWidth={2} /> Главная
                </span>
              ) : (
                <button
                  type="button"
                  className="text-xs font-semibold hover:underline"
                  onClick={() => setPrimaryMedia(productId, m.mediaId).then(() => router.refresh())}
                >
                  Сделать главной
                </button>
              )}
              <button
                type="button"
                aria-label="Удалить фотографию"
                className="ml-auto rounded p-1 text-steel hover:text-error"
                onClick={() =>
                  unlinkProductMedia(productId, m.mediaId).then(() => router.refresh())
                }
              >
                <Trash2 className="size-4" aria-hidden="true" strokeWidth={1.5} />
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

async function readImageMeta(
  file: File,
): Promise<{ width: number; height: number; blur: string } | null> {
  try {
    const bitmap = await createImageBitmap(file);
    const canvas = document.createElement('canvas');
    const w = 16;
    const h = Math.max(1, Math.round((bitmap.height / bitmap.width) * w));
    canvas.width = w;
    canvas.height = h;
    canvas.getContext('2d')?.drawImage(bitmap, 0, 0, w, h);
    return {
      width: bitmap.width,
      height: bitmap.height,
      blur: canvas.toDataURL('image/jpeg', 0.5),
    };
  } catch {
    return null;
  }
}
