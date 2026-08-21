import Link from 'next/link';
import { requireAdmin } from '@/lib/admin/session';
import { can } from '@/lib/admin/permissions';
import { emptyProductValues, getEditorOptions } from '@/lib/admin/queries/product-detail';
import { getFilterOptions } from '@/lib/admin/queries/products';
import { PageHeader } from '@/components/admin/ui';
import { ProductEditor } from '../[id]/product-editor';

export const dynamic = 'force-dynamic';

export default async function NewProductPage() {
  const session = await requireAdmin('products.edit');
  const [filters, options] = await Promise.all([getFilterOptions(), getEditorOptions()]);
  return (
    <>
      <PageHeader
        title="Новый товар"
        description="Заполните основные данные, цену и словацкий перевод; опубликовать можно только после загрузки энергетической этикетки и информационного листа."
        actions={
          <Link href="/admin/produkty" className="text-sm">
            ← Список товаров
          </Link>
        }
      />
      <ProductEditor
        product={null}
        initialValues={emptyProductValues()}
        categories={filters.categories}
        brands={filters.brands}
        products={options.products}
        canPrice={can(session.role, 'products.price')}
      />
    </>
  );
}
