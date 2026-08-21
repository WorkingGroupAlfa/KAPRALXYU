import Link from 'next/link';
import { Download, Plus } from 'lucide-react';
import { requireAdmin } from '@/lib/admin/session';
import { can } from '@/lib/admin/permissions';
import { getFilterOptions, listProducts, parseProductFilters } from '@/lib/admin/queries/products';
import { withParams, type RawParams } from '@/lib/admin/table';
import { PageHeader, SortHeader, TablePagination } from '@/components/admin/ui';
import { ProductsTable } from './products-table';

export const dynamic = 'force-dynamic';

export default async function ProductsPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  const session = await requireAdmin('products.view');
  const raw = await searchParams;
  const [{ rows, total, page, pageCount, state }, options] = await Promise.all([
    listProducts(raw),
    getFilterOptions(),
  ]);
  const f = parseProductFilters(raw);
  const href = (overrides: Record<string, string | number | undefined>) =>
    `/admin/produkty${withParams(raw, overrides)}`;
  const check = (name: string, checked: boolean, label: string) => (
    <label className="flex items-center gap-2 text-sm">
      <input
        type="checkbox"
        name={name}
        value="1"
        defaultChecked={checked}
        className="size-5 shrink-0 accent-frost"
      />
      {label}
    </label>
  );

  return (
    <>
      <PageHeader
        title="Товары"
        description="Цену и остаток на складе можно править прямо в строке (клик → Enter). Фильтры и сортировка хранятся в URL — ссылкой можно поделиться."
        actions={
          <>
            <a
              href={`/admin/produkty/export${withParams(raw, {})}`}
              className="inline-flex h-10 items-center gap-2 rounded border border-border-strong px-3 text-sm font-semibold no-underline hover:border-ink min-w-0 max-w-full"
            >
              <Download className="size-4" aria-hidden="true" strokeWidth={1.5} /> Export CSV
            </a>
            {can(session.role, 'products.edit') ? (
              <Link
                href="/admin/produkty/novy"
                className="inline-flex h-10 items-center gap-2 rounded bg-frost px-4 text-sm font-semibold text-paper no-underline hover:bg-frost-strong"
              >
                <Plus className="size-4" aria-hidden="true" strokeWidth={2} /> Новый товар{' '}
                <span className="data text-xs opacity-70">n</span>
              </Link>
            ) : null}
          </>
        }
      />
      <form
        method="get"
        className="mb-4 grid gap-3 rounded border border-border bg-paper p-3 sm:grid-cols-2 md:items-end lg:grid-cols-[minmax(0,1fr)_auto_auto_auto] [&>*]:min-w-0"
      >
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-xs text-steel">Поиск (название, SKU)</span>
          <input
            name="q"
            defaultValue={f.q ?? ''}
            className="h-9 rounded border border-border-strong px-2 min-w-0 max-w-full"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-xs text-steel">Категория</span>
          <select
            name="category"
            defaultValue={f.category ?? ''}
            className="h-9 rounded border border-border-strong bg-paper px-2 min-w-0 max-w-full"
          >
            <option value="">Все</option>
            {options.categories.map((c) => (
              <option key={c.id} value={c.id}>
                {'— '.repeat(c.depth)}
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-xs text-steel">Бренд</span>
          <select
            name="brand"
            defaultValue={f.brand ?? ''}
            className="h-9 rounded border border-border-strong bg-paper px-2 min-w-0 max-w-full"
          >
            <option value="">Все</option>
            {options.brands.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-xs text-steel">Статус</span>
          <select
            name="status"
            defaultValue={f.status ?? ''}
            className="h-9 rounded border border-border-strong bg-paper px-2 min-w-0 max-w-full"
          >
            <option value="">Все</option>
            <option value="ACTIVE">Активен</option>
            <option value="DRAFT">Черновик</option>
            <option value="ARCHIVED">Архив</option>
          </select>
        </label>
        <div className="flex flex-wrap items-center gap-4 md:col-span-4">
          {check('outOfStock', Boolean(f.outOfStock), 'Нет на складе')}
          {check('untranslated', Boolean(f.untranslated), 'Без перевода')}
          {check('noLabel', Boolean(f.noLabel), 'Без энергетической этикетки')}
          <button
            type="submit"
            className="ml-auto h-9 rounded border border-ink bg-ink px-4 text-sm font-semibold text-paper"
          >
            Фильтровать
          </button>
          <Link href="/admin/produkty" className="text-sm">
            Отмена
          </Link>
        </div>
      </form>
      <div className="mb-2 flex flex-wrap items-center gap-4 text-xs text-steel [&_a]:min-h-6 [&_a]:min-w-6 [&_a]:justify-center">
        <span>Сортировка:</span>
        {(['name', 'sku', 'price', 'stock', 'updatedAt', 'status'] as const).map((field) => (
          <SortHeader
            key={field}
            field={field}
            label={
              {
                name: 'название',
                sku: 'SKU',
                price: 'цена',
                stock: 'остаток',
                updatedAt: 'изменено',
                status: 'статус',
              }[field]
            }
            current={state.sort}
            buildHref={(fld, dir) => href({ sort: fld, dir, page: undefined })}
          />
        ))}
      </div>
      <ProductsTable
        rows={rows}
        canPrice={can(session.role, 'products.price')}
        canStock={can(session.role, 'stock.edit')}
        categories={options.categories}
      />
      <TablePagination
        page={page}
        pageCount={pageCount}
        total={total}
        buildHref={(p) => href({ page: p })}
      />
    </>
  );
}
