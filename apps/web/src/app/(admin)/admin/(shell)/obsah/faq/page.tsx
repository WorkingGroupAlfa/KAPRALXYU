import { requireAdmin } from '@/lib/admin/session';
import { prisma } from '@/lib/db';
import { loadCategoriesForSelect } from '@/lib/admin/queries/content';
import { firstParam, type RawParams } from '@/lib/admin/table';
import { PageHeader } from '@/components/admin/ui';
import { ContentNav } from '../content-nav';
import { CategoryFaqEditor } from './faq-editor';

export const dynamic = 'force-dynamic';

/** FAQ per category (feeds the category page accordion + FAQPage JSON-LD). */
export default async function CategoryFaqPage({
  searchParams,
}: {
  searchParams: Promise<RawParams>;
}) {
  await requireAdmin('content.edit');
  const raw = await searchParams;
  const categories = await loadCategoriesForSelect();
  const categoryId = firstParam(raw, 'category') ?? categories[0]?.id ?? '';
  const items = categoryId
    ? await prisma.faqItem.findMany({
        where: { categoryId },
        orderBy: [{ sortOrder: 'asc' }, { locale: 'asc' }],
      })
    : [];
  return (
    <>
      <PageHeader
        title="FAQ категорий"
        description="5–8 вопросов на категорию на каждом языке. Показываются под списком товаров и в структурированных данных."
      />
      <ContentNav />
      <form method="get" className="mb-4 flex items-end gap-2">
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-xs text-steel">Категория</span>
          <select
            name="category"
            defaultValue={categoryId}
            className="h-9 min-w-72 rounded border border-border-strong bg-paper px-2 min-w-0 max-w-full"
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {'— '.repeat(c.depth)}
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <button type="submit" className="h-9 rounded border border-ink px-3 text-sm font-semibold">
          Открыть
        </button>
      </form>
      {categoryId ? (
        <CategoryFaqEditor
          key={categoryId}
          categoryId={categoryId}
          initial={items.map((i) => ({ locale: i.locale, question: i.question, answer: i.answer }))}
        />
      ) : null}
    </>
  );
}
