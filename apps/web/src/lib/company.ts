/**
 * Seller identity shown in the footer, contact page, invoices and JSON-LD.
 * REVIEW: company data — every value marked with a placeholder must be replaced before launch.
 * Once the admin Settings screen exists (phase 4) these become the fallback for Setting("company").
 */
export const company = {
  brandName: 'Terra Energia',
  legalName: 'Terra Energia s. r. o.',
  street: 'Landererova 7743/8',
  city: 'Bratislava – mestská časť Staré Mesto',
  postalCode: '811 09',
  countryCode: 'SK',
  ico: '57 642 753',
  dic: '2122983731',
  icDph: '', // Not provided yet: hidden everywhere while empty. REVIEW: company data
  registry: 'Obchodný register Mestského súdu Bratislava III, oddiel Sro, vložka č. 201575/B',
  supervisor:
    'Slovenská obchodná inšpekcia (SOI), Inšpektorát SOI pre Bratislavský kraj, Bajkalská 21/A, 827 99 Bratislava',
  phone: '+421 XXX XXX XXX', // REVIEW: company data
  phoneHref: 'tel:+421000000000', // REVIEW: company data
  email: 'info@terraenergia.sk', // REVIEW: company data
  openingHours: { days: 'Mo-Fr', opens: '08:00', closes: '17:00' },
  odrUrl: 'https://ec.europa.eu/consumers/odr',
  foundedOn: '2026-07-17', // date of registration
  serviceRegion: 'Bratislavský kraj', // REVIEW: company data
} as const;

export const hasPlaceholderCompanyData = company.phone.includes('X');
