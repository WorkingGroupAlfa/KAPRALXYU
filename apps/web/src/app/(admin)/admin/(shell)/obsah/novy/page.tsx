import { requireAdmin } from '@/lib/admin/session';
import type { PageFormValues } from '@/lib/admin/schemas/content';
import { loadCategoriesForSelect } from '@/lib/admin/queries/content';
import { PageHeader } from '@/components/admin/ui';
import { ContentNav } from '../content-nav';
import { PageEditor } from '../[id]/page-editor';

export const dynamic = 'force-dynamic';

export default async function NewPagePage() {
  await requireAdmin('content.edit');
  const categories = await loadCategoriesForSelect();
  const empty = {
    title: '',
    slug: '',
    excerpt: '',
    bodyHtml: '',
    metaTitle: '',
    metaDescription: '',
    noIndex: false,
  };
  const values: PageFormValues = {
    key: '',
    template: 'GUIDE',
    isActive: false,
    relatedCategoryKey: null,
    publishedAt: null,
    translations: { sk: { ...empty }, en: { ...empty }, de: { ...empty }, uk: { ...empty } },
    faq: [],
  };
  return (
    <>
      <PageHeader title="Новая страница" />
      <ContentNav />
      <PageEditor pageId={null} initialValues={values} categories={categories} />
    </>
  );
}
