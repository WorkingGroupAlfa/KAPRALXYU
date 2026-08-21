import 'server-only';
import { prisma } from '@/lib/db';

export async function loadCategoriesForSelect(): Promise<
  Array<{ id: string; key: string; name: string; depth: number }>
> {
  const cats = await prisma.category.findMany({
    orderBy: { sortOrder: 'asc' },
    include: { translations: { where: { locale: 'SK' } } },
  });
  const byId = new Map(cats.map((c) => [c.id, c]));
  const depth = (id: string, d = 0): number => {
    const c = byId.get(id);
    return c?.parentId ? depth(c.parentId, d + 1) : d;
  };
  return cats.map((c) => ({
    id: c.id,
    key: c.slug,
    name: c.translations[0]?.name ?? c.slug,
    depth: depth(c.id),
  }));
}
