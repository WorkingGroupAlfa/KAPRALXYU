import Link from 'next/link';
import { Plus } from 'lucide-react';
import { requireAdmin } from '@/lib/admin/session';
import { prisma } from '@/lib/db';
import { fmt } from '@/lib/admin/format';
import { PageHeader, TranslationDots } from '@/components/admin/ui';
import { Badge } from '@/components/ui/badge';
import { ContentNav } from './content-nav';

export const dynamic = 'force-dynamic';

const TEMPLATE_LABEL = {
  LEGAL: 'Правовая страница',
  GUIDE: 'Статья (советы)',
  LANDING: 'Лендинг',
} as const;

export default async function ContentPagesPage() {
  await requireAdmin('content.edit');
  const pages = await prisma.page.findMany({
    orderBy: [{ template: 'asc' }, { key: 'asc' }],
    include: { translations: { select: { locale: true, title: true } } },
  });
  return (
    <>
      <PageHeader
        title="Контент"
        description="Правовые страницы, статьи в советах и лендинги. У каждой — переводы на четыре языка и необязательный FAQ."
        actions={
          <Link
            href="/admin/obsah/novy"
            className="inline-flex h-10 items-center gap-2 rounded bg-frost px-4 text-sm font-semibold text-paper no-underline hover:bg-frost-strong"
          >
            <Plus className="size-4" aria-hidden="true" strokeWidth={2} /> Новая страница{' '}
            <span className="data text-xs opacity-70">n</span>
          </Link>
        }
      />
      <ContentNav />
      <div
        tabIndex={0}
        className="overflow-x-auto rounded border border-border bg-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-frost"
      >
        <table className="w-full min-w-[28rem] text-sm">
          <thead className="border-b border-border-strong text-left text-xs uppercase text-steel">
            <tr>
              <th className="px-3 py-2">Страница</th>
              <th className="px-3 py-2">Тип</th>
              <th className="px-3 py-2">Переводы</th>
              <th className="px-3 py-2">Статус</th>
              <th className="px-3 py-2">Изменено</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {pages.map((p) => {
              const sk = p.translations.find((t) => t.locale === 'SK');
              return (
                <tr key={p.id}>
                  <td className="px-3 py-2">
                    <Link
                      href={`/admin/obsah/${p.id}`}
                      className="font-semibold no-underline hover:underline"
                    >
                      {sk?.title ?? p.translations[0]?.title ?? p.key}
                    </Link>
                    <span className="data block text-xs text-steel">{p.key}</span>
                  </td>
                  <td className="px-3 py-2">{TEMPLATE_LABEL[p.template]}</td>
                  <td className="px-3 py-2">
                    <TranslationDots
                      done={{
                        sk: p.translations.some((t) => t.locale === 'SK'),
                        en: p.translations.some((t) => t.locale === 'EN'),
                        de: p.translations.some((t) => t.locale === 'DE'),
                        uk: p.translations.some((t) => t.locale === 'UK'),
                      }}
                    />
                  </td>
                  <td className="px-3 py-2">
                    <Badge variant={p.isActive ? 'success' : 'neutral'}>
                      {p.isActive ? 'Активна' : 'Скрыта'}
                    </Badge>
                  </td>
                  <td className="px-3 py-2 text-steel">{fmt.dateTime(p.updatedAt)}</td>
                </tr>
              );
            })}
            {pages.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-3 py-8 text-center text-steel">
                  Страниц пока нет.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </>
  );
}
