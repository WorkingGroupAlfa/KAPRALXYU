# Karpan — launch checklist

Work through every box before pointing the production domain at the app. Items marked **owner** need
the business owner; the rest are for the person deploying. Acceptance criteria from the brief are at
the end — re-run them on the production URL, not on localhost.

## 1. Infrastructure

- [ ] Node 22 LTS, pnpm 11, PostgreSQL 16 (managed) with automated snapshots; S3-compatible bucket for media
      (`S3_*` in `.env`, public read for `products/*`, CORS for browser PUT from the admin origin).
- [ ] Two processes behind a reverse proxy with TLS (Caddy / nginx): `apps/web` (`next start`, port 3000) and
      `apps/api` (`node dist/index.js`, port 4000). Only the web app is public; `/internal/*` on the api must **not**
      be reachable from the internet, `/api/webhooks/*` and `/health` may be.
- [ ] Reverse proxy: HTTP→HTTPS redirect, `X-Forwarded-For` / `X-Forwarded-Proto` passed through, request body limit ≥ 2 MB
      (media presign only — uploads go straight to S3), gzip/brotli, and a per-IP rate limit (e.g. 300 req/min) in front of
      both apps — the built-in limiters are per process.
- [ ] Process manager (systemd / pm2 / container restart policy) with `NODE_ENV=production`; graceful stop (SIGTERM) is handled.
- [ ] `.env` filled from `.env.example` on the server (never committed). Secrets rotated from the dev values:
      `ADMIN_JWT_SECRET`, `INTERNAL_API_TOKEN`, `CONSENT_IP_SALT`, database password, S3 keys, SMTP password.
- [ ] `NEXT_PUBLIC_SITE_URL` = production URL (feeds, sitemap, hreflang, OG images and e-mail links use it).
- [ ] Database: `pnpm db:deploy` (Prisma migrations) then `pnpm db:seed` once (idempotent; legal pages are only created,
      never overwritten). Shadow DB is not needed in production. Run `pnpm build` **with the database reachable** so product
      and guide pages are prerendered (products added later render on demand until the next build/revalidation).
- [ ] Backups: cron `node scripts/backup-db.mjs` daily (`BACKUP_DIR`, `BACKUP_KEEP_DAYS`, optional `BACKUP_S3_COPY_CMD`),
      **and** a restore test into a scratch database performed once (`pg_restore --clean --if-exists --no-owner -d …`).
- [ ] Health checks wired to an uptime monitor: `GET /api/health` (web; 503 when DB down) and `GET /ready` (api).
- [ ] Logs shipped: web prints JSON lines (`karpan-web`), api uses pino (`karpan-api`); set `LOG_LEVEL=info`.
- [ ] Error tracking: `/api/log` receives client boundary reports; forward server logs with `level=error` to your alerting.
- [ ] Time zone of servers/cron = Europe/Bratislava or UTC consistently; reservation release job (api scheduler) is running
      (log line `release-reservations` every minute).

## 2. Payments and e-mail

- [ ] **owner** Stripe live keys (`STRIPE_SECRET_KEY`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`) and webhook endpoint
      `https://<domain>/api/webhooks/stripe` → `STRIPE_WEBHOOK_SECRET`; events: `payment_intent.succeeded`,
      `payment_intent.payment_failed`, `charge.refunded`. Test one live card payment + refund from the admin.
- [ ] **owner** Bank account for transfers (`BANK_IBAN`, `BANK_BIC`) — also entered in admin → Nastavenia → Predávajúci
      (feeds proformas and legal pages).
- [ ] COD fee / limit and reservation TTL reviewed in admin → Nastavenia → Pokladňa.
- [ ] Comgate: leave disabled unless a contract exists (`COMGATE_*` empty → provider not offered).
- [ ] SMTP (`SMTP_HOST/PORT/USER/PASS`, `MAIL_FROM`, `MAIL_ORDERS_TO`) — send a test order in each language and check
      SPF/DKIM/DMARC of the sending domain (otherwise order mails land in spam).
- [ ] PAY by square QR on proformas: pending library approval (see README "open items"); until then the proforma, the
      thank-you page and the e-mails carry IBAN + VS + amount as text (no QR is promised anywhere).
- [ ] Invoice numbering: the yearly sequence `invoice_seq_YYYY` starts at 1 on the first paid order of the year; if the
      accountant needs a different prefix/offset, set it before the first live payment (`SELECT setval(...)`).
- [ ] Send one test order per language and confirm the confirmation e-mail carries `obchodne-podmienky.pdf` and the
      withdrawal form, and that the payment confirmation carries the invoice PDF (api log lists attachments).

## 3. Content, legal, company data (owner)

- [ ] Admin → Nastavenia → Predávajúci: legal name, address, IČO/DIČ/IČ DPH, registry entry, phone, e-mail, IBAN. This
      replaces every `REVIEW: company data` placeholder (footer, contact, legal pages, e-mails, proforma, withdrawal PDF).
- [ ] Legal pages (admin → Контент, template LEGAL) read by a Slovak lawyer; EN/DE/UK checked by a native speaker
      (`REVIEW: native check` markers; the Ukrainian set lives in `seed/data/legal-uk.ts` and is an informative
      translation — the Slovak wording prevails). Bump `policy.version` in Настройки after material changes
      (re-asks consent).
- [ ] Assets from ASSETS-NEEDED.md uploaded: product photos, energy labels + product fiches (PDF) per HVAC product,
      declarations of conformity, brand logos, OG fallback photo. Products in energy-labelled categories cannot be
      published without label + fiche (admin publish checklist).
- [ ] Prices, stock, lead times and shipping tariffs verified in admin (Sklad, Nastavenia → Doprava).
- [ ] Guides and category copy proofread in all four languages (`REVIEW: facts` markers — subsidy rates, prices;
      `REVIEW: native check` on the EN/DE/UK translations).
- [ ] Contact page: opening hours, service region map bounds, phone hours in `messages/*.json` (`common.phoneHours`).

## 4. Analytics, search, comparison engines

- [ ] `NEXT_PUBLIC_GTM_ID` set only if a GTM container exists; inside GTM use Consent Mode v2 defaults (the site sends
      `consent default/update`) and GA4/Ads tags gated on `analytics_storage` / `ad_storage`.
- [ ] Google Search Console: verify domain, submit `https://<domain>/sitemap.xml`; check hreflang report after a week.
- [ ] Google Merchant Center: feed `https://<domain>/feeds/google-merchant.xml` (scheduled fetch daily); fix items flagged
      for missing image / GTIN. Heureka: `/feeds/heureka.xml`; Pricemania: `/feeds/pricemania.xml`.
- [ ] robots: `/robots.txt` reachable, admin/api/cart/checkout disallowed; `/ui-kit` returns 404 with `NODE_ENV=production`.

## 5. Security

- [ ] Change the seeded owner password (admin → Môj profil) and enable TOTP for every OWNER/MANAGER; delete unused accounts.
- [ ] `ADMIN_JWT_SECRET` ≥ 32 random chars; `INTERNAL_API_TOKEN` random; api `/internal` blocked at the proxy.
- [ ] Response headers verified on the production URL (HSTS, nosniff, frame-options, referrer-policy, permissions-policy).
- [ ] Optional hardening: Content-Security-Policy. Suggested starting point (report-only first):
      `default-src 'self'; script-src 'self' 'unsafe-inline' https://js.stripe.com https://www.googletagmanager.com;
frame-src https://js.stripe.com https://hooks.stripe.com; connect-src 'self' https://api.stripe.com
https://www.google-analytics.com; img-src 'self' data: https:; style-src 'self' 'unsafe-inline'; font-src 'self'`.
- [ ] Dependencies: `pnpm audit --prod` clean (transitive overrides for postcss / sharp / deepmerge-ts live in
      `pnpm-workspace.yaml`; re-check after upgrading Next or Prisma); Node/pnpm pinned in `package.json#engines`.
- [ ] Rate limits in place (built in: checkout 6/10 min, forms 8/10 min, admin login 10/15 min per IP+e-mail,
      search 120/min, consent 20/min, webhooks 300/min, add-to-cart 60/min, sizing 30/10 min, coupons 10/10 min,
      password re-checks 10/15 min) — plus the proxy limit above.
- [ ] `INTERNAL_API_TOKEN` is mandatory (≥ 16 chars) — the api refuses to start without it.
- [ ] After rotating `ADMIN_JWT_SECRET` or resetting a password, old admin sessions are rejected (session version);
      stale cookies are cleared via `/admin/odhlasenie` automatically.

## 6. Acceptance criteria (brief §12) — re-run on production

- [ ] `pnpm build && pnpm typecheck && pnpm lint` clean, zero warnings.
- [ ] Lighthouse, product page, mobile, simulated 4G: Performance ≥ 92, Accessibility 100, Best Practices ≥ 95, SEO 100
      (last local run over HTTP/2: 95 / 100 / 100 / 100 — serve over HTTP/2 + TLS with compression; over plain HTTP/1.1 the
      score drops to ~90 because of connection limits).
- [ ] axe-core on home, category, product, checkout: zero critical/serious (last run: zero violations on 24 page states
      at 1366 px and at 390 px).
- [ ] Responsive sweep re-run after any layout change: 320 → 2560 px plus 740×360 landscape, no horizontal overflow,
      no target under 24 px, no control under 16 px (see the audit tooling in the dev environment). Spot-check on a
      real phone: iOS Safari (safe areas, no zoom on input focus) and Android Chrome (address-bar collapse, 100dvh).
- [ ] Full purchase path by keyboard only, focus always visible.
- [ ] Before any CMP click: zero third-party requests, zero non-necessary cookies (DevTools → Network/Application).
- [ ] Locale switch on any page keeps context and lands on the translated slug (product, category, guide, legal).
- [ ] An order with a pre-charged split unit cannot be placed without an install choice (our install / certificate / certified
      business).
- [ ] A product without energy label + product fiche cannot be published (energy-labelled categories).
- [ ] Replayed webhook does not duplicate a payment or downgrade a final status.
- [ ] No screen contains the forbidden patterns of brief §9.1 (no Lorem ipsum, no emoji icons, no UI-kit look).

## 7. Day-1 operations

- [ ] Admin roles created (WAREHOUSE / SUPPORT / CONTENT) with own accounts; shortcuts and inline editing shown to staff.
- [ ] Order notification copy (`MAIL_ORDERS_TO`) reaches the dispatcher; internal note + status flow rehearsed on a test order,
      then the test order cancelled and test data removed (customers, enquiries).
- [ ] Data-request (GDPR) process owner named; Compliance screen checked weekly.
- [ ] Backup restore drill scheduled quarterly; policy version bump procedure documented for the owner.
