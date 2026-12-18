import type { Messages } from 'next-intl';
import { getMessages } from 'next-intl/server';

/** Texts of single pages. Their own layouts hand them to the browser; nobody else needs them. */
const PAGE_ONLY = [
  'checkout',
  'contactPage',
  'dataRequest',
  'guides',
  'installation',
  'installationPage',
  'legal',
  'payment',
  'product',
  'stock',
  'thankYou',
  'uiKit',
] as const satisfies readonly (keyof Messages)[];

/**
 * Translations for client components. Every page load and every client navigation carries what is
 * passed here, so the root layout sends only what is used everywhere; a page that needs more wraps
 * itself in a provider with `extra` (or in a plain NextIntlClientProvider, which sends everything).
 */
export async function clientMessages(extra: readonly (keyof Messages)[] = []): Promise<Messages> {
  const all = await getMessages();
  const skipped = new Set<string>(PAGE_ONLY.filter((name) => !extra.includes(name)));
  const { addToCart, buy } = all.product;
  const { added, goToCart, errors } = all.cart;
  return {
    product: { addToCart, buy },
    ...Object.fromEntries(Object.entries(all).filter(([name]) => !skipped.has(name))),
    ...(extra.includes('cart') ? {} : { cart: { added, goToCart, errors } }),
    home: { hero: { form: all.home.hero.form } },
  } as unknown as Messages;
}
