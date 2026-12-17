import { unstable_cache } from '@/lib/data-cache';
import { toDbLocale, type AppLocale } from '@karpan/shared';
import { prisma } from '@/lib/db';
import { cacheTags, REVALIDATE_SECONDS } from '@/lib/cache';
import { routing } from '@/i18n/routing';
import { sanitizeHtml } from '@/lib/html/sanitize';

/**
 * Category tree with translated slugs, cached under the `categories` tag.
 * Category URLs are hierarchical and fully translated: /klimatizacie/nastenne,
 * /en/air-conditioning/wall-mounted, /de/klimaanlagen/wandgeraete.
 */

export interface CategoryNode {
  id: string;
  key: string; // internal slug
  parentId: string | null;
  sortOrder: number;
  iconKey: string | null;
  thermalPosition: number | null;
  isActive: boolean;
  translations: Record<
    AppLocale,
    | {
        name: string;
        slug: string;
        h1: string | null;
        metaTitle: string | null;
        metaDescription: string | null;
        introHtml: string | null;
        seoFooterHtml: string | null;
      }
    | undefined
  >;
  children: CategoryNode[];
  /** Localized absolute paths (without locale prefix logic applied — see categoryHref). */
  paths: Partial<Record<AppLocale, string>>;
  depth: number;
}

async function loadTree(): Promise<CategoryNode[]> {
  const rows = await prisma.category.findMany({
    where: { isActive: true },
    orderBy: [{ sortOrder: 'asc' }],
    include: { translations: true },
  });

  const nodes = new Map<string, CategoryNode>();
  for (const row of rows) {
    const translations = {} as CategoryNode['translations'];
    for (const t of row.translations) {
      translations[t.locale.toLowerCase() as AppLocale] = {
        name: t.name,
        slug: t.slug,
        h1: t.h1,
        metaTitle: t.metaTitle,
        metaDescription: t.metaDescription,
        introHtml: t.introHtml ? sanitizeHtml(t.introHtml) : null,
        seoFooterHtml: t.seoFooterHtml ? sanitizeHtml(t.seoFooterHtml) : null,
      };
    }
    nodes.set(row.id, {
      id: row.id,
      key: row.slug,
      parentId: row.parentId,
      sortOrder: row.sortOrder,
      iconKey: row.iconKey,
      thermalPosition: row.thermalPosition,
      isActive: row.isActive,
      translations,
      children: [],
      paths: {},
      depth: 0,
    });
  }

  const roots: CategoryNode[] = [];
  for (const node of nodes.values()) {
    const parent = node.parentId ? nodes.get(node.parentId) : undefined;
    if (parent) parent.children.push(node);
    else roots.push(node);
  }

  const assignPaths = (
    node: CategoryNode,
    parentPaths: Partial<Record<AppLocale, string>>,
    depth: number,
  ) => {
    node.depth = depth;
    for (const locale of routing.locales) {
      const t = node.translations[locale];
      const parentPath = parentPaths[locale];
      if (!t) continue;
      if (node.parentId && !parentPath) continue; // parent untranslated → child unreachable in this locale
      node.paths[locale] = `${parentPath ?? ''}/${t.slug}`;
    }
    node.children.sort((a, b) => a.sortOrder - b.sortOrder);
    for (const child of node.children) assignPaths(child, node.paths, depth + 1);
  };
  roots.sort((a, b) => a.sortOrder - b.sortOrder);
  for (const root of roots) assignPaths(root, {}, 0);
  return roots;
}

export const getCategoryTree = unstable_cache(loadTree, ['category-tree'], {
  revalidate: REVALIDATE_SECONDS,
  tags: [cacheTags.categories],
});

export function flattenTree(roots: CategoryNode[]): CategoryNode[] {
  const out: CategoryNode[] = [];
  const walk = (n: CategoryNode) => {
    out.push(n);
    n.children.forEach(walk);
  };
  roots.forEach(walk);
  return out;
}

/** Resolves a URL path (segments after the locale prefix) to a category in the given locale. */
export async function resolveCategoryPath(
  segments: string[],
  locale: AppLocale,
): Promise<CategoryNode | null> {
  const path = `/${segments.join('/')}`;
  const all = flattenTree(await getCategoryTree());
  return all.find((n) => n.paths[locale] === path) ?? null;
}

export async function getCategoryById(id: string): Promise<CategoryNode | null> {
  return flattenTree(await getCategoryTree()).find((n) => n.id === id) ?? null;
}

export async function getCategoryByKey(key: string): Promise<CategoryNode | null> {
  return flattenTree(await getCategoryTree()).find((n) => n.key === key) ?? null;
}

/** Ancestors from root to the node (inclusive). */
export async function getCategoryTrail(node: CategoryNode): Promise<CategoryNode[]> {
  const all = flattenTree(await getCategoryTree());
  const byId = new Map(all.map((n) => [n.id, n]));
  const trail: CategoryNode[] = [];
  let current: CategoryNode | undefined = node;
  while (current) {
    trail.unshift(current);
    current = current.parentId ? byId.get(current.parentId) : undefined;
  }
  return trail;
}

/** All descendant ids including the node itself (for product queries on parent categories). */
export function collectCategoryIds(node: CategoryNode): string[] {
  const ids: string[] = [];
  const walk = (n: CategoryNode) => {
    ids.push(n.id);
    n.children.forEach(walk);
  };
  walk(node);
  return ids;
}

/** Category URL for a locale, with the locale prefix applied per routing config. */
export function categoryHref(node: Pick<CategoryNode, 'paths'>, locale: AppLocale): string | null {
  const path = node.paths[locale];
  if (!path) return null;
  return locale === routing.defaultLocale ? path : `/${locale}${path}`;
}

/** DB enum helper for queries that need the uppercase locale. */
export const dbLocale = toDbLocale;
