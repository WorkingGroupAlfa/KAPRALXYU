# ASSETS-NEEDED

Everything the storefront references but that only the client can supply. Items are grouped by
type; each entry names the storage key or config field the asset maps to. Nothing in this list is
substituted with stock imagery — until delivered, the UI shows a schematic placeholder block.

## 1. Company data (blocking for launch — legal identification)

Config: `apps/web/src/lib/company.ts` (later editable in admin → Settings). All fields marked
`REVIEW: company data`:

- Legal name, registered address, IČO, DIČ, IČ DPH, commercial-register entry
- Phone number (currently `+421 XXX XXX XXX`) and e-mail
- Founding year and number of completed installations (trust block: „12 rokov na trhu · 4 800 montáží“)
- Bank details for proforma invoices: `BANK_IBAN`, `BANK_BIC`, `BANK_ACCOUNT_HOLDER` (.env)
- Service-area definition for the Slovakia map (list of okresy or a polygon)

## 2. Product photography (media bucket `karpan-media`)

For every seeded product: main image on white, 4:3, ≥ 1600 × 1200 px, plus 2–3 gallery views
(installed indoor unit in a Slovak flat/house interior, outdoor unit, remote control).

| Storage key prefix            | Product                                                               |
| ----------------------------- | --------------------------------------------------------------------- |
| `products/dai-ftxf25e/`       | Daikin Sensira+ FTXF25E                                               |
| `products/dai-ftxf35e/`       | Daikin Sensira+ FTXF35E                                               |
| `products/dai-ftxf50e/`       | Daikin Sensira+ FTXF50E                                               |
| `products/dai-ftxm35r/`       | Daikin Perfera FTXM35R                                                |
| `products/dai-ftxm50r/`       | Daikin Perfera FTXM50R                                                |
| `products/mit-msz-hr35vf/`    | Mitsubishi Electric MSZ-HR35VF                                        |
| `products/mit-msz-ap35vgk/`   | Mitsubishi Electric MSZ-AP35VGK                                       |
| `products/mit-msz-ln35vg2/`   | Mitsubishi Electric MSZ-LN35VG2 (white + black variants)              |
| `products/dai-ebla09d3v3/`    | Daikin Altherma 3 M 9 kW                                              |
| `products/acc-brk-450/`       | Wall bracket 450 mm                                                   |
| `products/acc-kit-3m/`        | Installation kit 3 m                                                  |
| `products/srv-inst-split-3m/` | Installation service (photo of a technician at work, no stock people) |

Files expected: `main.jpg`, `gallery-1.jpg` … `gallery-3.jpg`. `Media.sizeBytes`, `width`, `height` and
`blurDataUrl` are recalculated on upload.

## 3. Compliance documents (PDF, per locale where the manufacturer provides them)

Storage key pattern: `documents/{sku}/{kind}-{locale}.pdf`, kinds:
`energy_label`, `datasheet` (product information sheet / informačný list), `declaration_conformity`, `manual`.

Required for every PHYSICAL product in categories Klimatizácie, Tepelné čerpadlá, Vykurovanie,
Vetranie, Ohrievače vody — a product cannot be ACTIVE without energy label + datasheet (admin
validation, phase 4). Seed rows exist as placeholders (`sizeBytes = 0`).

## 4. Brand logos

`brands/daikin/logo.svg`, `brands/mitsubishi-electric/logo.svg` — monochrome SVG preferred (rendered in `--steel`).

## 5. Technical data verification

Seeded specifications (SEER/SCOP, capacities, noise, refrigerant charge, dimensions, prices) are
demo values assembled from public datasheets and must be checked against the current
manufacturer datasheets and your price list before publishing. Source files:
`packages/db/prisma/seed/data/products-ac.ts`, `products-other.ts`.

## 6. Copy review

EN and DE storefront copy is human-written but should get a native read-through. Search for
`REVIEW: native check` in `packages/db/prisma/seed/data/*.ts` and `apps/web/messages/*.json`.

## 7. Legal texts (phase 5)

Obchodné podmienky, Reklamačný poriadok, Ochrana osobných údajov, Odstúpenie od zmluvy (+ PDF form),
Doprava a platba, Cookies, Vyhlásenie o prístupnosti — drafts will be produced in phase 5 and need
review by the client’s legal counsel.

## Product feeds (phase 6)

Google Merchant Center, Heureka and Pricemania require a real product photo per item; until photos are
uploaded (admin → Produkty → Médiá) feed items are emitted without `image_link`/`IMGURL` and will be flagged
by the comparison engines. GTIN/EAN codes should be filled in the variant barcode field for product matching.
