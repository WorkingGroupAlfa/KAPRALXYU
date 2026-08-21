import { requireAdmin } from '@/lib/admin/session';
import { prisma } from '@/lib/db';
import { fmt } from '@/lib/admin/format';
import { PageHeader } from '@/components/admin/ui';
import { ContentNav } from '../content-nav';
import { RedirectsEditor } from './redirects-editor';

export const dynamic = 'force-dynamic';

export default async function RedirectsPage() {
  await requireAdmin('content.edit');
  const rows = await prisma.redirect.findMany({ orderBy: { createdAt: 'desc' } });
  return (
    <>
      <PageHeader
        title="Редиректы"
        description="Старые URL → новые. 301 для постоянных переносов (по умолчанию), 302 для временных. Источник должен быть путём, начинающимся со слеша."
      />
      <ContentNav />
      <RedirectsEditor
        rows={rows.map((r) => ({
          id: r.id,
          fromPath: r.fromPath,
          toPath: r.toPath,
          statusCode: r.statusCode as 301 | 302,
          isActive: r.isActive,
          hits: r.hits,
          createdAt: fmt.date(r.createdAt),
        }))}
      />
    </>
  );
}
