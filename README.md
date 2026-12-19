# Karpan — e-shop klimatizačnej techniky (SK / EN / DE)

Production-grade storefront for air conditioning, heat pumps, heating, ventilation and water heaters
for the Slovak market, with certified installation as a catalogue service.

## Monorepo layout

```
apps/web         Next.js 15 (App Router, RSC, Server Actions), next-intl, Tailwind v4 — storefront + admin
apps/api         Node 22 + Express 5 — payment webhooks, integrations, cron jobs, PDF, e-mail
packages/db      Prisma 6 schema, migrations, seed; exports the PrismaClient singleton and types
packages/shared  Money/VAT helpers (integer cents), locale constants, PaymentProvider interface, Zod schemas
scripts/         with-env.mjs — runs a command with the repo-root .env loaded (no dependencies)
docker-compose.yml  Postgres 16 + MinIO for local development
```

## Requirements

- Node 22.x, pnpm 10+ (`npm i -g pnpm`)
- PostgreSQL 16 — either `docker compose up -d` or a local server
- S3-compatible storage for media (MinIO from docker-compose locally)

## First run

```bash
pnpm install
cp .env.example .env            # edit DATABASE_URL etc. if you do not use the compose defaults
pnpm infra:up                   # Postgres + MinIO (skip if you have your own Postgres)
pnpm db:generate
pnpm db:deploy                  # applies prisma/migrations
pnpm db:seed                    # 9 categories, 2 brands, 12 products, VAT rates, shipping methods
pnpm dev                        # builds packages, then runs web (:3000) and api (:4000)
```

Without Docker: create the role and database on your local server, enable the extensions and point
`DATABASE_URL` at it:

```sql
CREATE ROLE karpan WITH LOGIN PASSWORD 'karpan' CREATEDB;
CREATE DATABASE karpan OWNER karpan;
\c karpan
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE EXTENSION IF NOT EXISTS unaccent;
```

## Database on Vercel

Production uses a free Neon database in Frankfurt, connected through the Vercel Marketplace
(resource `terra-energia-db`). Vercel sets `DATABASE_URL` (pooled, used by the pages) and
`DATABASE_URL_UNPOOLED` (direct, used by migrations) for production only. Preview deployments and
local builds without `DATABASE_URL` pack a throwaway in-memory copy instead.

`pnpm build:demo` (`scripts/build-web.mjs`) applies new migrations, then syncs the catalogue from
`packages/db/prisma/seed` if those files changed, and prerenders the pages from a copy of that
catalogue (the build runs far from the database). The sync keeps product ids and stock counts and
never touches carts, orders, customers or enquiries. Products removed from the seed files are
archived. The seed files are the source of truth: catalogue rows edited directly in the database are
overwritten by the next sync. Run it by hand with `pnpm db:sync`.

## Everyday commands

| Command                                         | What it does                                                                              |
| ----------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `pnpm build`                                    | builds packages, then api and web                                                         |
| `pnpm typecheck` / `pnpm lint`                  | strict TS + ESLint across the workspace (zero warnings policy)                            |
| `pnpm db:migrate`                               | `prisma migrate dev` (needs a reachable DB)                                               |
| `pnpm db:migrate:diff`                          | prints SQL diff between migrations and schema (offline)                                   |
| `pnpm db:studio`                                | Prisma Studio                                                                             |
| `pnpm --filter @karpan/web dev`                 | web only, http://localhost:3000 (`/`, `/en`, `/de`, `/uk`, `/ui-kit` in dev)              |
| `pnpm --filter @karpan/db migrate:dev --name x` | create + apply a migration on the local DB (folder must sort after `20260818120000_init`) |
| `pnpm --filter @karpan/api dev`                 | api only, http://localhost:4000/health, `/ready`                                          |

## Storefront routes (phase 2)

| Route (sk)                                                                         | en / de / uk                                                        | What                                                                                                                            |
| ---------------------------------------------------------------------------------- | ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `/`                                                                                | `/en`, `/de`                                                        | home: sizing calculator, category axis, in-stock, installation, guides                                                          |
| `/katalog`                                                                         | `/en/catalogue`, `/de/katalog`                                      | category index                                                                                                                  |
| `/klimatizacie/nastenne`                                                           | `/en/air-conditioning/wall-mounted`, `/de/klimaanlagen/wandgeraete` | listing with URL filters (`kw`, `price`, `brand`, `class`, `noise`, `stock`, `inverter`, `wifi`, `refrigerant`, `sort`, `page`) |
| `/produkt/[slug]`                                                                  | `/en/product/[slug]`, `/de/produkt/[slug]`                          | product page (buy box, price with installation, energy label, parameters, docs, F-gas)                                          |
| `/vyhladavanie?q=`                                                                 | `/en/search`, `/de/suche`                                           | search (SKU + trigram/unaccent), suggestions via `/api/search`                                                                  |
| `/porovnanie?ids=`                                                                 | `/en/compare`, `/de/vergleich`                                      | comparison of up to 4 products                                                                                                  |
| `/kosik`                                                                           | `/en/cart`, `/de/warenkorb`                                         | cart (cookie session, Server Actions)                                                                                           |
| `/poradna`, `/poradna/[slug]`                                                      | `/en/guides`, `/de/ratgeber`                                        | guides                                                                                                                          |
| `/montaz`, `/kontakt`                                                              | `/en/installation`, `/en/contact` …                                 | installation info + site-visit form, contact + callback form                                                                    |
| `/sitemap.xml`, `/sitemaps/{products,categories,guides,static}.xml`, `/robots.txt` | —                                                                   | SEO                                                                                                                             |

Cache tags: `products`, `categories`, `pages`, `settings`, `product:{id}`, `category:{id}`, `page:{id}`
(`apps/web/src/lib/cache.ts`); ISR revalidate 3600 s.

## Checkout and payments (phase 3)

- `/pokladna` — single-page checkout (contact → delivery → installation/F-gas → payment → summary), Server Action `placeOrder`
  in `apps/web/src/lib/checkout/actions.ts`; orders get `YY-NNNNNN` numbers and an access token used in customer URLs.
- `/pokladna/platba/[orderNumber]?t=` — Stripe Payment Element (loads js.stripe.com only here);
  `/pokladna/dakujeme/[orderNumber]?t=` — confirmation, polls `/api/orders/[n]/status` until the webhook settles the payment.
- Providers (`packages/shared/src/payments`): `StripeProvider` (REST + Web Crypto signature check), `BankTransferProvider`
  (proforma, VS = order number without dash, PAY by square data string; QR rendering pending a library approval),
  `CashOnDeliveryProvider` (fee/limit from Settings), `ComgateProvider` (skeleton, `NotConfiguredError` until keys exist).
- Webhook: `POST {API}/api/webhooks/stripe` (raw body, `Stripe-Signature`), idempotent via `PaymentWebhookEvent(provider, eventId)`;
  final order states are never downgraded. Configure the endpoint in Stripe with `STRIPE_WEBHOOK_SECRET`.
- Stock: reserved at order creation (`Inventory.quantityReserved`), released by the api cron after `RESERVATION_TTL_MINUTES`,
  converted to `SALE` movements when paid (or immediately for COD).
- E-mail (api, nodemailer): order created / payment confirmed / shipped, sk-en-de-uk, HTML + text. Without `SMTP_HOST` mails are logged.
  Web → api trigger: `POST {API}/internal/orders/:id/notify` with `x-internal-token`.
- Admin hooks ready for phase 4: `POST /internal/payments/:id/mark-paid`, `POST /internal/jobs/release-reservations`.

## Admin panel (phase 4)

- URL `/admin` (Russian-only UI — the storefront stays sk/en/de/uk — `noindex`, no locale prefix). Login with the seeded
  owner (`ADMIN_SEED_EMAIL` / `ADMIN_SEED_PASSWORD` from `.env`), then change the password in **Мой профиль** and enable
  TOTP 2FA. Dates and money keep Slovak business formatting (`sk-SK`); catalog data is shown in its SK translation.
- Auth: argon2id passwords, HS256 JWT in the httpOnly cookie `karpan_admin` (path `/admin`, `ADMIN_SESSION_TTL_SECONDS`),
  optional TOTP (RFC 6238, no extra library). Middleware guards `/admin/*`; every Server Action re-checks the session and
  the role via `can(role, action)` (`apps/web/src/lib/admin/permissions.ts`).
- Roles: OWNER (all), MANAGER (all but settings/users), CONTENT (products without prices, translations, media, content),
  WAREHOUSE (stock, order statuses), SUPPORT (orders, notes, leads, GDPR read).
- Screens: Prehľad · Produkty (URL-state filters, inline price/stock, bulk actions, CSV export, editor with tabs
  Základné / Ceny a sklad / Preklady / Parametre / Médiá / Dokumenty / SEO / Súvisiace, publish checklist incl. energy label)
  · Sklad · Objednávky (list, detail with status transitions + e-mail preview, mark paid, shipment, refund, proforma print)
  · Dopyty (kanban) · Obsah (pages, FAQ, redirects, banners) · Nastavenia (company, tariffs, shipping, VAT, policy version,
  cookie registry) · Compliance (data requests with export/anonymise, consent log, audit log) · Používatelia · Môj profil.
- Every mutation writes `AuditLog` (`audit()` in `apps/web/src/lib/admin/audit.ts`); admin actions call `revalidateTag`,
  so storefront pages update within seconds.
- Media/documents upload straight to S3-compatible storage with presigned PUTs (`apps/web/src/lib/storage/s3.ts`, SigV4
  without an SDK). Locally run MinIO (or any S3) with the `S3_*` variables; without it uploads report a configuration error.
- Shortcuts: `/` search, `g p` / `g o` / `g s` / `g l` / `g c` / `g d` navigation, `n` new product. Global search
  (`/admin/hladat?q=`) understands order numbers, SKUs and e-mails.

## Legal and accessibility layer (phase 5)

- **Consent (own CMP)** — `components/consent/consent-provider.tsx`: banner with three equal buttons (accept / reject / settings),
  granular switches (NECESSARY locked, others OFF by default), decision in cookie `karpan_consent` (12 months, JSON) and in
  `ConsentLog` via `POST /api/consent` (anonId + daily-salted IP hash, policy version). Google Consent Mode v2 defaults are
  inlined in `<head>` (all denied); the GTM container (`NEXT_PUBLIC_GTM_ID`) loads only after ANALYTICS or MARKETING consent.
  Re-asks on policy version change (admin Settings → `policy.version`) or after 12 months; footer "Nastavenia cookies" and any
  `data-cmp-open` element reopen the dialog. Nothing about consent is read on the server, so pages stay static.
- **Legal pages** — `Page`/`PageTranslation` with template `LEGAL` (keys `legal-*`, seeded from `packages/db/prisma/seed/data/legal-*.ts`,
  editable in admin → Obsah, seed never overwrites edited texts). Routes under `app/[locale]/(legal)/*` render through
  `components/legal/legal-page.tsx`: `{{tokens}}` (seller identity from Settings, policy version, tariffs) and
  `<!-- slot:x -->` markers for live blocks — cookie table from `lib/cookies-registry.ts`, shipping tariffs from the DB,
  GDPR request form (`DataRequest` → admin Compliance), model withdrawal form.
- **Withdrawal form PDF** — `GET /api/withdrawal-form?locale=sk|en|de|uk[&inline=1]`, generated by the dependency-free
  `lib/pdf/mini-pdf.ts` (Helvetica with a custom glyph encoding for Slovak diacritics) from the current seller identity.
- **B2B price display** — topbar / mobile-menu switch "s DPH / bez DPH" (`components/catalog/price-mode.tsx`), persisted in
  cookie `karpan_price_mode`; `Price` shows net first in that mode.
- **Accessibility** — axe-core (WCAG 2.1 A/AA + best practices) is clean on all key pages; keyboard walk of checkout, native
  `<dialog>` modals (Esc, focus trap, focus return), 200 % zoom without horizontal scroll, `prefers-reduced-motion` honoured.
  Statement at `/vyhlasenie-o-pristupnosti`. Dev-only audit script: see the phase-5 report (headless Edge + axe via CDP).

## Content and growth (phase 6)

- **Guides** — 8 articles (`packages/db/prisma/seed/data/guides.ts` + `guides-more.ts`, Ukrainian copy in `guides-uk.ts`),
  sk/en/de/uk with FAQ (FAQPage JSON-LD),
  linked to a category (`relatedCategoryKey`). Guide → category + "Odporúčané produkty"; category and product pages show
  "Súvisiace návody" (`components/content/related-guides.tsx`, `listGuidesForCategories`).
- **Category copy** — every category has intro (above listing), SEO block (below) and 5 FAQ in four languages
  (`seed/data/category-content*.ts` with the Ukrainian block in `category-content-uk.ts`, merged into the category seed).
- **Redirects** — table `Redirect` (admin → Obsah → Presmerovania) is applied in the middleware: the edge fetches
  `/api/redirects` (cached under tag `redirects`, 60 s in-memory), 301 by default, hit counter via `/api/redirects/hit`.
- **Open Graph images** — generated with `next/og` (`lib/og/render.tsx`, Libre Franklin/Source Sans fetched from Google Fonts at
  runtime with in-memory cache): `[locale]/opengraph-image.tsx` (default), product, guide, and `/api/og/category` for the
  catch-all category route.
- **Feeds** — `/feeds/google-merchant.xml` (RSS 2.0 + `g:` incl. `energy_efficiency_class`, min/max class, shipping),
  `/feeds/heureka.xml`, `/feeds/pricemania.xml`; built from `lib/feeds/products.ts` (ACTIVE physical products, default
  variant, cheapest tariff, valid GTIN only). Products without a photo are emitted without image (Merchant Center flags them).
- **Analytics** — GA4 e-commerce events `view_item`, `add_to_cart`, `begin_checkout`, `purchase` pushed to `dataLayer`
  (`components/analytics/track.tsx`) **only** with ANALYTICS or MARKETING consent; `purchase` is de-duplicated per order.
- **Robots policy for facets** — filtered listings are `noindex, follow` with canonical to the clean category URL; whitelisted
  combinations with a `LandingFacet` row (category + brand, category + kW range) are indexable with their own title/H1/intro.

## Launch readiness (phase 7)

- **Errors** — `app/[locale]/error.tsx` (translated 500 with retry + error code), `app/global-error.tsx` (root fallback),
  `app/(admin)/admin/error.tsx`, `app/[locale]/not-found.tsx`. Client boundaries report to `POST /api/log`
  (rate limited) → structured server log (`lib/log.ts`, JSON lines in production, `karpan-web`).
- **Rate limiting** — `lib/rate-limit.ts` (in-memory sliding window per process): checkout `placeOrder` 6/10 min,
  lead/notify forms 8/10 min, GDPR request 5/h, admin login 10/15 min per IP+e-mail, `/api/search` 120/min,
  `/api/consent` 20/min, `/api/log` 10/min; api: webhooks 300/min, internal 600/min (`apps/api/src/lib/rate-limit.ts`).
  Add a proxy-level limit for multi-instance deployments.
- **Form protection** — honeypot + minimum fill time on lead, notify, GDPR and checkout forms; no CAPTCHA (accessibility).
- **Health** — `GET /api/health` (web: DB + api readiness, 503 when DB down), api `GET /health` / `GET /ready`.
- **Backups** — `pnpm db:backup` → `scripts/backup-db.mjs` (pg_dump custom format, retention, optional off-site copy);
  restore with `pg_restore --clean --if-exists --no-owner -d "$DATABASE_URL" backups/<file>.dump`.
- **Security headers** — nosniff, frame-options, referrer-policy, permissions-policy, HSTS (`next.config.ts`); CSP proposal
  in LAUNCH-CHECKLIST.md.
- **Docs** — LAUNCH-CHECKLIST.md (infrastructure, payments, legal/content, analytics, security, acceptance criteria),
  ASSETS-NEEDED.md.
- **Performance budget** — fonts are self-hosted, subsetted woff2 via `next/font/local` (`apps/web/src/fonts`,
  regenerate with `python scripts/subset-fonts.py`; ~80 KB preloaded instead of ~180 KB); product and guide pages are
  prerendered per locale (`generateStaticParams`) so they are served from the ISR cache even through the locale rewrite;
  the CMP banner is server-rendered and hidden pre-paint for returning visitors; non-critical islands (toasts, compare bar,
  locale suggestion) load after hydration. Lighthouse (mobile, simulated 4G, over HTTP/2): Performance 95,
  Accessibility 100, Best Practices 100, SEO 100 on the product page.

## Audit fix pass (post phase 7)

Changes made after the full audit (legal / functional / security / responsive / consistency):

- **Pricing & legal** — recycling fee is part of the line price and shown as "z toho recyklačný poplatok" everywhere
  (cart, checkout, thank-you, proforma, invoice, e-mail); lowest price of the last 30 days (`PriceHistory`, written by
  every price change and seed) under every price; GPSR manufacturer / EU responsible person block on the product page
  (`Brand.manufacturer*`, `Brand.euResponsible*`); seller identity, service region and supervisor come from admin →
  Nastavenia everywhere (topbar, menus, JSON-LD, legal tokens, PDFs); F-gas certificate number required for
  OWN_CERTIFIED_INSTALLER and CERTIFIED_BUSINESS.
- **Invoices** — `Invoice` row issued automatically when an order is marked paid (api `ensureInvoice`, yearly sequence
  `FYY-NNNNNN`); PDF rendered on demand by `lib/pdf/invoice.ts` (mini-pdf): customer `GET /api/orders/:number/invoice?t=<token>`,
  staff `GET /admin/objednavky/:id/faktura`; attached to the `payment_confirmed` e-mail and linked on the thank-you page.
- **Durable medium** — order confirmation e-mail attaches the terms (`GET /api/legal/terms?locale=`, any legal page as PDF
  via `lib/pdf/legal.ts`) and the model withdrawal form, plus the withdrawal instruction in the body; legal pages have
  "Download as PDF". The api `notify` endpoint queues the mail (202) so PDF fetching never blocks checkout.
- **Coupons** — `lib/checkout/coupons.ts` (PERCENT / FIXED / FREE_SHIPPING, window, max uses, minimum, category);
  cart page input (`applyCoupon` / `removeCoupon`), checkout/thank-you/e-mail/invoice rows, `usedCount` consumed in the
  order transaction; admin → Obsah → Kupóny.
- **Banners** — admin banners render on home / category / checkout (`components/marketing/banners.tsx`, date window).
- **Reviews** — approved `ProductReview`s shown in a product tab; `aggregateRating` only when reviews exist.
- **Back in stock** — api job `back-in-stock` (every 10 min) e-mails pending requests once stock returns.
- **VIES / RPO** — live REST calls (`packages/shared/src/integrations`), 4 s timeout, 24 h in-memory cache; failures are
  "unknown" (priced with VAT), never "invalid". `lookupIco` autofills the B2B block.
- **Security** — allow-list HTML sanitizer (`lib/html/sanitize.ts`) on admin save and on render of every editorial
  field; JWT `sv` claim + `AdminUser.sessionVersion` (password change/reset logs out other sessions; stale cookies go
  through `/admin/odhlasenie`); failed logins audited; rate limits on addToCart, sizing, coupon, password re-checks;
  redirect targets restricted to same-site paths; SVG uploads removed; `cost_eur` only for roles with `products.price`;
  `INTERNAL_API_TOKEN` required (≥ 16 chars, constant-time compare); `/api/log` keeps only an IP hash.
- **Responsive** — topbar trimmed below `lg`, category intro collapsed on phones (pre-paint script), HTML map labels
  ≥ 11 px, admin grids/tables scroll instead of overflowing, ≥ 24 px tap height on footer/breadcrumb links.
- **Open items** — PAY by square QR (needs a library decision — UI and e-mails no longer promise it), OSS VAT for
  non-SK destinations (code path exists, shipping is SK-only so it is dormant), customer accounts
  (`Customer.showPricesWithoutVat` is reserved; the storefront uses the `karpan_price_mode` cookie).

## Responsive & accessibility pass

Swept with headless Edge over 15 viewports (320, 360, 390, 414, 480, 600, 740×360 landscape, 768,
820, 1024, 1180, 1280, 1440, 1920, 2560) × 25 public pages + 15 admin pages, plus overlays
(CMP, mobile menu, filter sheet, dialogs, toasts), 400 % zoom (= 320 CSS px), the WCAG 1.4.12
text-spacing stress test and axe-core on desktop and mobile.

What changed:

- **Nothing overflows horizontally any more.** The offenders were: the cart icon in the header
  (`cn()` joins classes without merging, so `hidden md:inline-flex` lost against the component's own
  `inline-flex` and the icon stayed on phones), buttons with `whitespace-nowrap` (a 329 px wide
  "Objednať s povinnosťou platby" widened the whole checkout grid at 320 px), `<select>` elements
  sized by their longest option and `<input>` elements sized by `size` (both now `min-w-0`), the
  filter + sort row, and the language-suggestion banner.
- **Buttons wrap instead of pushing the layout** — `min-h-*` instead of fixed heights, so a wrapped
  label grows the button.
- **Targets ≥ 24 px** (WCAG 2.5.8): topbar/footer/product/contact/cart/checkout links, the category
  intro summary, product-card links and the consent links in the checkout (24 px line boxes).
  Checkboxes are 20 px, never squashed (`shrink-0`), and always inside a ≥ 40 px label.
- **Form controls are ≥ 16 px** so iOS does not zoom the page on focus.
- **Mobile gallery is operable without a mouse** — the dot indicators are buttons (`role="tab"`),
  not decoration; horizontally scrolling regions (compare table, admin tables, legal tables) are
  focusable so they can be scrolled with the keyboard.
- **Safe areas and mobile chrome** — `env(safe-area-inset-*)` on the container gutter and the fixed
  bottom bar, footer padded so the bar never covers it, `100dvh` everywhere, no tap-highlight flash.
- **Long strings wrap** — `overflow-wrap` on body text and on `.data` (SKU, IBAN, order numbers).
- **Windows High Contrast** — a `forced-colors` block keeps hairlines and focus rings visible.
- **Dialogs** no longer nest a `banner` landmark; axe (wcag2a/aa + wcag21a/aa + best-practice) is
  clean on 24 states at 1366 px and at 390 px.

The sweep scripts are not part of the repo; see `d:/Didiedze/_karpan-audit/README-audit.md` in the
dev environment for how to re-run them.

## Deployment (production)

1. Server: Node 22 LTS, pnpm 11, PostgreSQL 16, S3-compatible bucket, reverse proxy with TLS.
2. `git clone … && pnpm install --frozen-lockfile`; copy `.env.example` → `.env`, fill every value (see LAUNCH-CHECKLIST.md §1).
3. `pnpm build` (packages → api → web).
4. `pnpm db:deploy` (migrations), then `pnpm db:seed` once.
5. Start: `cd apps/api && node dist/index.js` and `cd apps/web && pnpm start` (both under a process manager,
   `NODE_ENV=production`). Proxy `https://<domain>` → web:3000; expose api only for `/api/webhooks/*` and `/health`.
6. Cron: `node scripts/backup-db.mjs` daily; the api scheduler (reservation release, cart purge) runs inside the api process.
7. Point Stripe webhooks at `https://<domain>/api/webhooks/stripe`, submit `sitemap.xml` and the product feeds, run the
   acceptance criteria from LAUNCH-CHECKLIST.md §6 against the live URL.

## Conventions

- Money is always integer cents (`Int`), currency EUR; VAT rates in basis points (`2300` = 23 %).
- Translatable content lives in `*Translation` tables; UI strings in `apps/web/messages/{sk,en,de,uk}.json`.
  The admin panel is Russian and does not use message files (its copy is inline).
- Locales: `sk` (default, no prefix), `/en`, `/de`, `/uk`; static slugs in `apps/web/src/i18n/routing.ts`,
  entity slugs (categories, products, guides) resolved from the DB.
- Design tokens are CSS variables in `apps/web/src/app/globals.css` (`--ink`, `--paper`, `--surface`,
  `--steel`, `--frost`, `--ember`); Tailwind utilities are generated from them via `@theme inline`.
- All input is validated with Zod at the boundary (Server Actions, Route Handlers, webhooks).
- Comments in code are English; site copy is sk/en/de/uk and the admin UI is Russian. `<!-- REVIEW: native check -->`
  marks EN/DE/UK copy that should be read by a native speaker before launch.

## Environment

Every variable is documented in `.env.example`. Never commit `.env`.
