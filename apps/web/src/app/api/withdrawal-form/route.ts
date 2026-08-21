import { NextResponse, type NextRequest } from 'next/server';
import { isAppLocale, type AppLocale } from '@karpan/shared';
import { MiniPdf } from '@/lib/pdf/mini-pdf';
import { WITHDRAWAL_FORM_TEXT } from '@/lib/legal/withdrawal-form-text';
import { getCompany } from '@/lib/settings';

/**
 * GET /api/withdrawal-form?locale=sk[&inline=1] — model withdrawal form as PDF, generated on the
 * fly from the current seller identity (admin Settings). `inline=1` opens it for printing.
 */
const COMBINING = /\p{M}/gu;

export async function GET(req: NextRequest): Promise<Response> {
  const raw = req.nextUrl.searchParams.get('locale') ?? 'sk';
  const locale: AppLocale = isAppLocale(raw) ? raw : 'sk';
  const inline = req.nextUrl.searchParams.get('inline') === '1';
  const t = WITHDRAWAL_FORM_TEXT[locale];
  const company = await getCompany();
  // PDF metadata is PDFDocEncoding, not our font encoding → plain ASCII there.
  const ascii = (s: string) => s.normalize('NFD').replace(COMBINING, '');

  const pdf = new MiniPdf({
    title: ascii(t.heading),
    author: ascii(company.legalName),
    subject: ascii(t.heading),
    lang: locale,
  });
  pdf.paragraph(t.heading.toUpperCase(), { size: 15, bold: true, gap: 2 });
  pdf.paragraph(t.hint, { size: 9.5, color: [0.36, 0.4, 0.45], gap: 10 });
  pdf.rule();
  pdf.paragraph(t.addressee, { bold: true, gap: 2 });
  pdf.paragraph(
    `${company.legalName}\n${company.street}, ${company.postalCode} ${company.city}\n${company.email}`,
    { gap: 14 },
  );
  pdf.field(t.statement, 3);
  for (const f of t.fields) pdf.field(f, 1);
  pdf.space(6);
  pdf.field(t.signature, 2);
  pdf.field(t.date, 1);
  pdf.space(8);
  pdf.paragraph(t.footnote, { size: 9, color: [0.36, 0.4, 0.45] });
  pdf.space(10);
  pdf.rule();
  pdf.paragraph(`${company.legalName} · IČO ${company.ico} · ${company.email} · ${company.phone}`, {
    size: 8.5,
    color: [0.36, 0.4, 0.45],
  });

  const bytes = pdf.toBuffer();
  return new NextResponse(bytes, {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Length': String(bytes.byteLength),
      'Content-Disposition': `${inline ? 'inline' : 'attachment'}; filename="${t.fileName}"`,
      'Cache-Control': 'private, max-age=0',
      'X-Robots-Tag': 'noindex',
    },
  });
}
