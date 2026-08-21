import { requireAdmin } from '@/lib/admin/session';
import { prisma } from '@/lib/db';
import { PageHeader } from '@/components/admin/ui';
import { ContentNav } from '../content-nav';
import { BannersEditor } from './banners-editor';

export const dynamic = 'force-dynamic';

export default async function BannersPage() {
  await requireAdmin('content.edit');
  const rows = await prisma.banner.findMany({
    orderBy: [{ placement: 'asc' }, { sortOrder: 'asc' }],
  });
  return (
    <>
      <PageHeader
        title="Баннеры"
        description="Информационные полосы (напр. сезонная акция, отпуск сервиса). Четыре языка, срок действия, размещение."
      />
      <ContentNav />
      <BannersEditor
        rows={rows.map((b) => ({
          id: b.id,
          key: b.key,
          placement: b.placement as 'home_top' | 'category_top' | 'checkout',
          titleSk: b.titleSk,
          titleEn: b.titleEn,
          titleDe: b.titleDe,
          titleUk: b.titleUk,
          bodySk: b.bodySk ?? '',
          bodyEn: b.bodyEn ?? '',
          bodyDe: b.bodyDe ?? '',
          bodyUk: b.bodyUk ?? '',
          ctaLabelSk: b.ctaLabelSk ?? '',
          ctaLabelEn: b.ctaLabelEn ?? '',
          ctaLabelDe: b.ctaLabelDe ?? '',
          ctaLabelUk: b.ctaLabelUk ?? '',
          ctaHref: b.ctaHref ?? '',
          startsAt: b.startsAt?.toISOString().slice(0, 10) ?? '',
          endsAt: b.endsAt?.toISOString().slice(0, 10) ?? '',
          isActive: b.isActive,
          sortOrder: b.sortOrder,
        }))}
      />
    </>
  );
}
