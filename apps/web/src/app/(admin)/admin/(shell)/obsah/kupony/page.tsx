import { requireAdmin } from '@/lib/admin/session';
import { prisma } from '@/lib/db';
import { PageHeader } from '@/components/admin/ui';
import { ContentNav } from '../content-nav';
import { CouponsEditor } from './coupons-editor';

export const dynamic = 'force-dynamic';

export default async function CouponsPage() {
  await requireAdmin('content.edit');
  const [rows, categories] = await Promise.all([
    prisma.coupon.findMany({ orderBy: [{ isActive: 'desc' }, { createdAt: 'desc' }] }),
    prisma.category.findMany({
      where: { isActive: true },
      include: { translations: { where: { locale: 'SK' } } },
      orderBy: { sortOrder: 'asc' },
    }),
  ]);
  return (
    <>
      <PageHeader
        title="Купоны"
        description="Промокоды для корзины: процент, фиксированная сумма или бесплатная доставка; срок действия, лимит использований, минимальная сумма, при необходимости — только одна категория."
      />
      <ContentNav />
      <CouponsEditor
        categories={categories.map((c) => ({
          id: c.id,
          name: c.translations[0]?.name ?? c.slug,
        }))}
        rows={rows.map((c) => ({
          id: c.id,
          code: c.code,
          kind: c.kind,
          value: c.value,
          minOrderCents: c.minOrderCents,
          maxUses: c.maxUses,
          usedCount: c.usedCount,
          startsAt: c.startsAt?.toISOString().slice(0, 10) ?? '',
          endsAt: c.endsAt?.toISOString().slice(0, 10) ?? '',
          appliesToCategoryId: c.appliesToCategoryId ?? '',
          isActive: c.isActive,
        }))}
      />
    </>
  );
}
