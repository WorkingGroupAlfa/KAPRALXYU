import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/admin/session';
import { prisma } from '@/lib/db';
import type { PageFormValues } from '@/lib/admin/schemas/content';
import { loadCategoriesForSelect } from '@/lib/admin/queries/content';
import { PageHeader } from '@/components/admin/ui';
import { ContentNav } from '../content-nav';
import { PageEditor } from './page-editor';
import type { DbLocale } from '@karpan/shared';

export const dynamic = 'force-dynamic';

export default async function EditPagePage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin('content.edit');
  const { id } = await params;
  const [page, categories] = await Promise.all([
    prisma.page.findUnique({
      where: { id },
      include: { translations: true, faqItems: { orderBy: { sortOrder: 'asc' } } },
    }),
    loadCategoriesForSelect(),
  ]);
  if (!page) notFound();
  const tr = (l: DbLocale) => {
    const t = page.translations.find((x) => x.locale === l);
    return {
      title: t?.title ?? '',
      slug: t?.slug ?? '',
      excerpt: t?.excerpt ?? '',
      bodyHtml: t?.bodyHtml ?? '',
      metaTitle: t?.metaTitle ?? '',
      metaDescription: t?.metaDescription ?? '',
      noIndex: t?.noIndex ?? false,
    };
  };
  const values: PageFormValues = {
    key: page.key,
    template: page.template,
    isActive: page.isActive,
    relatedCategoryKey: page.relatedCategoryKey,
    publishedAt: page.publishedAt?.toISOString() ?? null,
    translations: { sk: tr('SK'), en: tr('EN'), de: tr('DE'), uk: tr('UK') },
    faq: page.faqItems.map((f) => ({ locale: f.locale, question: f.question, answer: f.answer })),
  };
  return (
    <>
      <PageHeader eyebrow={page.key} title={values.translations.sk.title || 'Страница'} />
      <ContentNav />
      <PageEditor
        key={page.updatedAt.toISOString()}
        pageId={page.id}
        initialValues={values}
        categories={categories}
      />
    </>
  );
}
