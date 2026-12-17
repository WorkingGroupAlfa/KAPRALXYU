/**
 * Seller identity shown in the footer, contact page, invoices and JSON-LD.
 * REVIEW: company data — every value marked with a placeholder must be replaced before launch.
 * Once the admin Settings screen exists (phase 4) these become the fallback for Setting("company").
 */
export const company = {
  brandName: 'Terra Energia',
  legalName: 'Terra Energia s. r. o.', // REVIEW: company data
  street: 'Ulica 1', // REVIEW: company data
  city: 'Bratislava', // REVIEW: company data
  postalCode: '811 01', // REVIEW: company data
  countryCode: 'SK',
  ico: '00 000 000', // REVIEW: company data
  dic: '2000000000', // REVIEW: company data
  icDph: 'SK2000000000', // REVIEW: company data
  registry: 'Obchodný register Mestského súdu Bratislava III, oddiel Sro, vložka č. 00000/B', // REVIEW: company data
  supervisor:
    'Slovenská obchodná inšpekcia (SOI), Inšpektorát SOI pre Bratislavský kraj, Bajkalská 21/A, 827 99 Bratislava',
  phone: '+421 XXX XXX XXX', // REVIEW: company data
  phoneHref: 'tel:+421000000000', // REVIEW: company data
  email: 'info@terraenergia.sk', // REVIEW: company data
  openingHours: { days: 'Mo-Fr', opens: '08:00', closes: '17:00' },
  odrUrl: 'https://ec.europa.eu/consumers/odr',
  foundedYear: 2014, // "12 rokov na trhu" as of 2026 — REVIEW: company data
  completedInstallations: 4800, // REVIEW: company data
  serviceRegion: 'Bratislavský kraj', // REVIEW: company data
} as const;

export const hasPlaceholderCompanyData = company.phone.includes('X');
