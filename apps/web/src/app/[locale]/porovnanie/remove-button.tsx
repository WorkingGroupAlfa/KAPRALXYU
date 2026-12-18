'use client';

import { X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useCompare } from '@/components/catalog/compare';

/** Removes a product from the compare list and from the URL (?ids=). */
export function CompareRemoveButton({ productId, label }: { productId: string; label: string }) {
  const { remove } = useCompare();
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={() => {
        remove(productId);
        const url = new URL(window.location.href);
        const ids = (url.searchParams.get('ids') ?? '')
          .split(',')
          .filter((id) => id && id !== productId);
        if (ids.length) url.searchParams.set('ids', ids.join(','));
        else url.searchParams.delete('ids');
        router.replace(`${url.pathname}${url.search}`);
      }}
      className="inline-flex h-9 items-center gap-1 self-start rounded border border-border-strong bg-paper px-2 text-sm hover:border-ink"
    >
      <X className="size-4" aria-hidden="true" strokeWidth={1.5} />
      {label}
    </button>
  );
}
