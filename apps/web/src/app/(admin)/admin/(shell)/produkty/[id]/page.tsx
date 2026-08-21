import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/admin/session';
import { can } from '@/lib/admin/permissions';
import { getEditorOptions, getProductEditorData } from '@/lib/admin/queries/product-detail';
import { getFilterOptions } from '@/lib/admin/queries/products';
import { PageHeader } from '@/components/admin/ui';
import { ProductEditor } from './product-editor';

export const dynamic = 'force-dynamic';

export default async function ProductEditPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await requireAdmin('products.edit');
  const { id } = await params;
  const [product, filters, options] = await Promise.all([
    getProductEditorData(id),
    getFilterOptions(),
    getEditorOptions(),
  ]);
  if (!product) notFound();
  return (
    <>
      <PageHeader
        eyebrow={product.values.sku}
        title={product.values.translations.sk.name || 'Товар без названия'}
        actions={
          <Link href="/admin/produkty" className="text-sm">
            ← Список товаров
          </Link>
        }
      />
      <ProductEditor
        key={product.updatedAt}
        product={product}
        initialValues={product.values}
        categories={filters.categories}
        brands={filters.brands}
        products={options.products}
        canPrice={can(session.role, 'products.price')}
      />
    </>
  );
}
