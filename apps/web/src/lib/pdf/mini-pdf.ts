/**
 * Minimal dependency-free PDF writer for simple text documents (withdrawal form).
 *
 * Why not a library: the stack forbids new dependencies without approval, and a one-page form
 * needs only text, rules and the standard Helvetica fonts. Central-European letters (č ď ľ ň ŕ š ť ž…)
 * are outside WinAnsi, so the fonts get a custom single-byte /Differences encoding built from
 * Adobe glyph names — every mainstream viewer (Acrobat, PDFium/Chrome, pdf.js/Firefox, Preview)
 * resolves those names in its Helvetica substitute. Widths are only used for line wrapping; the
 * standard-14 fonts carry their own metrics.
 *
 * A single-byte table holds 128 slots, which is not enough for Latin + Cyrillic at once, so the
 * document picks one of two tables from `meta.lang`: the Latin-extended one (default) or the
 * Ukrainian/Russian one (Cyrillic via afii glyph names + the Slovak letters that appear in the
 * seller identity). Characters outside the chosen table are written as '?'.
 */

// Adobe glyph names for the characters we may emit beyond ASCII (Latin-1 letters + SK/CZ + typography).
const LATIN_EXTRA: Array<[string, string]> = [
  ['€', 'Euro'],
  ['‚', 'quotesinglbase'],
  ['„', 'quotedblbase'],
  ['…', 'ellipsis'],
  ['‘', 'quoteleft'],
  ['’', 'quoteright'],
  ['“', 'quotedblleft'],
  ['”', 'quotedblright'],
  ['•', 'bullet'],
  ['–', 'endash'],
  ['—', 'emdash'],
  ['§', 'section'],
  ['°', 'degree'],
  ['©', 'copyright'],
  ['®', 'registered'],
  ['«', 'guillemotleft'],
  ['»', 'guillemotright'],
  ['·', 'periodcentered'],
  ['±', 'plusminus'],
  ['×', 'multiply'],
  ['÷', 'divide'],
  ['µ', 'mu'],
  ['¶', 'paragraph'],
  [' ', 'space'],
  ['À', 'Agrave'],
  ['Á', 'Aacute'],
  ['Â', 'Acircumflex'],
  ['Ã', 'Atilde'],
  ['Ä', 'Adieresis'],
  ['Å', 'Aring'],
  ['Æ', 'AE'],
  ['Ç', 'Ccedilla'],
  ['È', 'Egrave'],
  ['É', 'Eacute'],
  ['Ê', 'Ecircumflex'],
  ['Ë', 'Edieresis'],
  ['Ì', 'Igrave'],
  ['Í', 'Iacute'],
  ['Î', 'Icircumflex'],
  ['Ï', 'Idieresis'],
  ['Ð', 'Eth'],
  ['Ñ', 'Ntilde'],
  ['Ò', 'Ograve'],
  ['Ó', 'Oacute'],
  ['Ô', 'Ocircumflex'],
  ['Õ', 'Otilde'],
  ['Ö', 'Odieresis'],
  ['Ø', 'Oslash'],
  ['Ù', 'Ugrave'],
  ['Ú', 'Uacute'],
  ['Û', 'Ucircumflex'],
  ['Ü', 'Udieresis'],
  ['Ý', 'Yacute'],
  ['Þ', 'Thorn'],
  ['ß', 'germandbls'],
  ['à', 'agrave'],
  ['á', 'aacute'],
  ['â', 'acircumflex'],
  ['ã', 'atilde'],
  ['ä', 'adieresis'],
  ['å', 'aring'],
  ['æ', 'ae'],
  ['ç', 'ccedilla'],
  ['è', 'egrave'],
  ['é', 'eacute'],
  ['ê', 'ecircumflex'],
  ['ë', 'edieresis'],
  ['ì', 'igrave'],
  ['í', 'iacute'],
  ['î', 'icircumflex'],
  ['ï', 'idieresis'],
  ['ð', 'eth'],
  ['ñ', 'ntilde'],
  ['ò', 'ograve'],
  ['ó', 'oacute'],
  ['ô', 'ocircumflex'],
  ['õ', 'otilde'],
  ['ö', 'odieresis'],
  ['ø', 'oslash'],
  ['ù', 'ugrave'],
  ['ú', 'uacute'],
  ['û', 'ucircumflex'],
  ['ü', 'udieresis'],
  ['ý', 'yacute'],
  ['þ', 'thorn'],
  ['ÿ', 'ydieresis'],
  ['Č', 'Ccaron'],
  ['č', 'ccaron'],
  ['Ď', 'Dcaron'],
  ['ď', 'dcaron'],
  ['Ě', 'Ecaron'],
  ['ě', 'ecaron'],
  ['Ĺ', 'Lacute'],
  ['ĺ', 'lacute'],
  ['Ľ', 'Lcaron'],
  ['ľ', 'lcaron'],
  ['Ň', 'Ncaron'],
  ['ň', 'ncaron'],
  ['Ŕ', 'Racute'],
  ['ŕ', 'racute'],
  ['Ř', 'Rcaron'],
  ['ř', 'rcaron'],
  ['Š', 'Scaron'],
  ['š', 'scaron'],
  ['Ť', 'Tcaron'],
  ['ť', 'tcaron'],
  ['Ů', 'Uring'],
  ['ů', 'uring'],
  ['Ž', 'Zcaron'],
  ['ž', 'zcaron'],
  ['Ő', 'Ohungarumlaut'],
  ['ő', 'ohungarumlaut'],
  ['Ű', 'Uhungarumlaut'],
  ['ű', 'uhungarumlaut'],
  ['Ł', 'Lslash'],
  ['ł', 'lslash'],
];

/** Shared typography + the Slovak letters that appear in the seller identity on Ukrainian documents. */
const SHARED_EXTRA: Array<[string, string]> = [
  ['€', 'Euro'],
  ['„', 'quotedblbase'],
  ['“', 'quotedblleft'],
  ['”', 'quotedblright'],
  ['‘', 'quoteleft'],
  ['’', 'quoteright'],
  ['…', 'ellipsis'],
  ['•', 'bullet'],
  ['–', 'endash'],
  ['—', 'emdash'],
  ['§', 'section'],
  ['°', 'degree'],
  ['«', 'guillemotleft'],
  ['»', 'guillemotright'],
  ['·', 'periodcentered'],
  ['×', 'multiply'],
  ['Á', 'Aacute'],
  ['á', 'aacute'],
  ['Ä', 'Adieresis'],
  ['ä', 'adieresis'],
  ['Č', 'Ccaron'],
  ['č', 'ccaron'],
  ['Ď', 'Dcaron'],
  ['ď', 'dcaron'],
  ['É', 'Eacute'],
  ['é', 'eacute'],
  ['Í', 'Iacute'],
  ['í', 'iacute'],
  ['Ĺ', 'Lacute'],
  ['ĺ', 'lacute'],
  ['Ľ', 'Lcaron'],
  ['ľ', 'lcaron'],
  ['Ň', 'Ncaron'],
  ['ň', 'ncaron'],
  ['Ó', 'Oacute'],
  ['ó', 'oacute'],
  ['Ô', 'Ocircumflex'],
  ['ô', 'ocircumflex'],
  ['Ŕ', 'Racute'],
  ['ŕ', 'racute'],
  ['Š', 'Scaron'],
  ['š', 'scaron'],
  ['Ť', 'Tcaron'],
  ['ť', 'tcaron'],
  ['Ú', 'Uacute'],
  ['ú', 'uacute'],
  ['Ý', 'Yacute'],
  ['ý', 'yacute'],
  ['Ž', 'Zcaron'],
  ['ž', 'zcaron'],
];

/** Cyrillic letters used by Ukrainian and Russian, as Adobe (afii) glyph names. */
const CYRILLIC_EXTRA: Array<[string, string]> = [
  ...SHARED_EXTRA,
  // afii numbering is not contiguous: Ё/ё sit between Е and Ж (afii10023 / afii10071).
  ...'АБВГДЕ'.split('').map((ch, i): [string, string] => [ch, `afii${10017 + i}`]),
  ...'ЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ'
    .split('')
    .map((ch, i): [string, string] => [ch, `afii${10024 + i}`]),
  ...'абвгде'.split('').map((ch, i): [string, string] => [ch, `afii${10065 + i}`]),
  ...'жзийклмнопрстуфхцчшщъыьэюя'
    .split('')
    .map((ch, i): [string, string] => [ch, `afii${10072 + i}`]),
  ['Ё', 'afii10023'],
  ['ё', 'afii10071'],
  ['Ґ', 'afii10050'],
  ['ґ', 'afii10098'],
  ['Є', 'afii10053'],
  ['є', 'afii10101'],
  ['І', 'afii10055'],
  ['і', 'afii10103'],
  ['Ї', 'afii10056'],
  ['ї', 'afii10104'],
];

interface Encoding {
  codeOf: Map<string, number>;
  glyphAt: string[];
}

function buildEncoding(list: Array<[string, string]>): Encoding {
  const codeOf = new Map<string, number>();
  const glyphAt: string[] = [];
  list.forEach(([ch, glyph], i) => {
    codeOf.set(ch, 128 + i);
    glyphAt[i] = glyph;
  });
  if (glyphAt.length > 128) throw new Error('mini-pdf: encoding overflow');
  return { codeOf, glyphAt };
}

const LATIN = buildEncoding(LATIN_EXTRA);
const CYRILLIC = buildEncoding(CYRILLIC_EXTRA);

/** Documents in a Cyrillic language get the Cyrillic table; everything else the Latin one. */
function encodingFor(lang: string | undefined): Encoding {
  const l = (lang ?? '').toLowerCase();
  return l.startsWith('uk') || l.startsWith('ru') ? CYRILLIC : LATIN;
}

/** Helvetica / Helvetica-Bold advance widths (per 1000 em) for ASCII 32..126, from the AFM files. */
const W_REG = [
  278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556,
  556, 556, 556, 556, 556, 556, 556, 278, 278, 584, 584, 584, 556, 1015, 667, 667, 722, 722, 667,
  611, 778, 722, 278, 500, 667, 556, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667,
  667, 611, 278, 278, 278, 469, 556, 333, 556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500,
  222, 833, 556, 556, 556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584,
];
const W_BOLD = [
  278, 333, 474, 556, 556, 889, 722, 238, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556,
  556, 556, 556, 556, 556, 556, 556, 333, 333, 584, 584, 584, 611, 975, 722, 722, 722, 722, 667,
  611, 778, 722, 278, 556, 722, 611, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667,
  667, 611, 333, 278, 333, 584, 556, 333, 556, 611, 556, 611, 556, 333, 611, 611, 278, 278, 556,
  278, 889, 611, 611, 611, 611, 389, 556, 333, 611, 556, 778, 556, 556, 500, 389, 280, 389, 584,
];
const SPECIAL_W: Record<string, number> = {
  Euro: 556,
  endash: 556,
  emdash: 1000,
  bullet: 350,
  ellipsis: 1000,
  quoteleft: 222,
  quoteright: 222,
  quotedblleft: 333,
  quotedblright: 333,
  quotesinglbase: 222,
  quotedblbase: 333,
  section: 556,
  degree: 400,
  copyright: 737,
  registered: 737,
  guillemotleft: 556,
  guillemotright: 556,
  periodcentered: 278,
  plusminus: 584,
  multiply: 584,
  divide: 584,
  mu: 556,
  paragraph: 537,
  germandbls: 611,
  ae: 889,
  AE: 1000,
  oslash: 611,
  Oslash: 778,
  eth: 556,
  Eth: 722,
  thorn: 556,
  Thorn: 667,
  Lslash: 556,
  lslash: 222,
};

function charWidth(ch: string, bold: boolean, enc: Encoding): number {
  const code = ch.charCodeAt(0);
  const table = bold ? W_BOLD : W_REG;
  if (code >= 32 && code <= 126) return table[code - 32] ?? 556;
  const glyph = enc.glyphAt[(enc.codeOf.get(ch) ?? 128) - 128] ?? '';
  if (SPECIAL_W[glyph] !== undefined) return SPECIAL_W[glyph] ?? 556;
  // Cyrillic (afii…) has no width table here; the Helvetica average is close enough for wrapping.
  if (glyph.startsWith('afii')) return bold ? 611 : 556;
  // Accented letter: width of its base letter (first char of the glyph name).
  const base = glyph.charAt(0);
  const baseCode = base.charCodeAt(0);
  return baseCode >= 32 && baseCode <= 126 ? (table[baseCode - 32] ?? 556) : 556;
}

export function textWidth(text: string, size: number, bold = false, enc: Encoding = LATIN): number {
  let w = 0;
  for (const ch of text) w += charWidth(ch, bold, enc);
  return (w / 1000) * size;
}

function encode(text: string, enc: Encoding): Uint8Array {
  const out: number[] = [];
  for (const ch of text.normalize('NFC')) {
    const code = ch.charCodeAt(0);
    if (code >= 32 && code <= 126) out.push(code);
    else if (enc.codeOf.has(ch)) out.push(enc.codeOf.get(ch) ?? 63);
    else if (code === 10) out.push(32);
    else out.push(63); // '?'
  }
  return Uint8Array.from(out);
}

function pdfString(text: string, enc: Encoding): string {
  const bytes = encode(text, enc);
  let s = '(';
  for (const b of bytes) {
    if (b === 0x28 || b === 0x29 || b === 0x5c) s += '\\' + String.fromCharCode(b);
    else if (b < 32 || b > 126) s += '\\' + b.toString(8).padStart(3, '0');
    else s += String.fromCharCode(b);
  }
  return s + ')';
}

export interface PdfTextOptions {
  size?: number;
  bold?: boolean;
  gap?: number; // extra space after the paragraph
  color?: [number, number, number]; // 0..1 gray-ish rgb
}

/** A4 portrait page builder with automatic wrapping and page breaks. */
export class MiniPdf {
  private readonly pages: string[][] = [];
  private y = 0;
  readonly width = 595.28;
  readonly height = 841.89;
  readonly margin = 56;
  readonly lineHeight = 1.4;

  private readonly enc: Encoding;

  constructor(
    private readonly meta: { title: string; author: string; subject?: string; lang?: string },
  ) {
    this.enc = encodingFor(meta.lang);
    this.newPage();
  }

  /** Width of a text run in the document's own encoding (used for wrapping and right alignment). */
  private measure(text: string, size: number, bold: boolean): number {
    return textWidth(text, size, bold, this.enc);
  }

  /** Escaped PDF literal string in the document's own encoding. */
  private str(text: string): string {
    return pdfString(text, this.enc);
  }

  /**
   * Advance widths for the codes we actually use. Standard-14 fonts may omit /Widths, but then a
   * viewer has no metrics for the custom /Differences codes (Cyrillic in particular) and stacks the
   * glyphs on one spot, so the table is always written out.
   */
  private widthsArray(bold: boolean): string {
    const charAt = new Map<number, string>();
    for (const [ch, code] of this.enc.codeOf) charAt.set(code, ch);
    const last = 128 + this.enc.glyphAt.length - 1;
    const table = bold ? W_BOLD : W_REG;
    const widths: number[] = [];
    for (let code = 32; code <= last; code++) {
      if (code <= 126) widths.push(table[code - 32] ?? 556);
      else if (code === 127) widths.push(0);
      else widths.push(Math.round(charWidth(charAt.get(code) ?? ' ', bold, this.enc)));
    }
    return `[${widths.join(' ')}]`;
  }

  private get ops(): string[] {
    const p = this.pages[this.pages.length - 1];
    if (!p) throw new Error('no page');
    return p;
  }

  newPage(): void {
    this.pages.push([]);
    this.y = this.height - this.margin;
  }

  private ensure(h: number): void {
    if (this.y - h < this.margin) this.newPage();
  }

  space(pt: number): void {
    this.y -= pt;
  }

  private wrap(text: string, size: number, bold: boolean, maxWidth: number): string[] {
    const lines: string[] = [];
    for (const para of text.split('\n')) {
      const words = para.split(/\s+/).filter(Boolean);
      let line = '';
      for (const w of words) {
        const probe = line ? `${line} ${w}` : w;
        if (this.measure(probe, size, bold) <= maxWidth || !line) line = probe;
        else {
          lines.push(line);
          line = w;
        }
      }
      lines.push(line);
    }
    return lines;
  }

  paragraph(text: string, o: PdfTextOptions = {}): void {
    const size = o.size ?? 10.5;
    const bold = o.bold ?? false;
    const maxWidth = this.width - this.margin * 2;
    const lines = this.wrap(text, size, bold, maxWidth);
    const lh = size * this.lineHeight;
    for (const line of lines) {
      this.ensure(lh);
      const [r, g, b] = o.color ?? [0.08, 0.094, 0.114];
      this.ops.push(
        `BT ${r} ${g} ${b} rg /${bold ? 'F2' : 'F1'} ${size} Tf ${this.margin} ${(this.y - size).toFixed(2)} Td ${this.str(line)} Tj ET`,
      );
      this.y -= lh;
    }
    this.y -= o.gap ?? size * 0.6;
  }

  /** Label followed by a dotted answer line (fill-in field), possibly spanning several rows. */
  field(label: string, rows = 1, size = 10.5): void {
    const maxWidth = this.width - this.margin * 2;
    const lh = size * this.lineHeight;
    const labelLines = this.wrap(label, size, false, maxWidth);
    for (const line of labelLines) {
      this.ensure(lh);
      this.ops.push(
        `BT 0.08 0.094 0.114 rg /F1 ${size} Tf ${this.margin} ${(this.y - size).toFixed(2)} Td ${this.str(line)} Tj ET`,
      );
      this.y -= lh;
    }
    for (let i = 0; i < rows; i++) {
      this.ensure(lh + 4);
      this.y -= lh;
      this.ops.push(
        `0.36 0.4 0.45 RG 0.5 w [1 2] 0 d ${this.margin} ${(this.y + 3).toFixed(2)} m ${(this.width - this.margin).toFixed(2)} ${(this.y + 3).toFixed(2)} l S [] 0 d`,
      );
    }
    this.y -= size * 0.5;
  }

  /**
   * One table row. `width` values are fractions of the content width (they should sum to ≤ 1);
   * right-aligned cells are used for amounts. Long cells wrap; the row height is the tallest cell.
   */
  row(
    cells: Array<{ text: string; width: number; align?: 'left' | 'right'; bold?: boolean }>,
    o: { size?: number; gap?: number; rule?: boolean; color?: [number, number, number] } = {},
  ): void {
    const size = o.size ?? 9.5;
    const lh = size * this.lineHeight;
    const contentWidth = this.width - this.margin * 2;
    const gutter = 6;
    const wrapped = cells.map((c) => ({
      ...c,
      lines: this.wrap(c.text, size, c.bold ?? false, contentWidth * c.width - gutter),
    }));
    const rows = Math.max(1, ...wrapped.map((c) => c.lines.length));
    this.ensure(rows * lh + (o.rule ? 6 : 0));
    const [r, g, b] = o.color ?? [0.08, 0.094, 0.114];
    let x = this.margin;
    for (const c of wrapped) {
      const cellWidth = contentWidth * c.width;
      c.lines.forEach((line, i) => {
        const w = this.measure(line, size, c.bold ?? false);
        const tx = c.align === 'right' ? x + cellWidth - gutter - w : x;
        this.ops.push(
          `BT ${r} ${g} ${b} rg /${c.bold ? 'F2' : 'F1'} ${size} Tf ${tx.toFixed(2)} ${(this.y - size - i * lh).toFixed(2)} Td ${this.str(line)} Tj ET`,
        );
      });
      x += cellWidth;
    }
    this.y -= rows * lh;
    if (o.rule) {
      this.ops.push(
        `0.88 0.9 0.92 RG 0.5 w ${this.margin} ${(this.y - 1).toFixed(2)} m ${(this.width - this.margin).toFixed(2)} ${(this.y - 1).toFixed(2)} l S`,
      );
      this.y -= 4;
    }
    this.y -= o.gap ?? 2;
  }

  /** Two-column block: left and right texts side by side (addresses, meta). */
  columns(left: string, right: string, o: PdfTextOptions = {}): void {
    const size = o.size ?? 10;
    const bold = o.bold ?? false;
    const half = (this.width - this.margin * 2) / 2 - 8;
    const l = this.wrap(left, size, bold, half);
    const r = this.wrap(right, size, bold, half);
    const lh = size * this.lineHeight;
    const rows = Math.max(l.length, r.length);
    this.ensure(rows * lh);
    const [cr, cg, cb] = o.color ?? [0.08, 0.094, 0.114];
    const font = bold ? 'F2' : 'F1';
    for (let i = 0; i < rows; i++) {
      const y = (this.y - size - i * lh).toFixed(2);
      if (l[i])
        this.ops.push(
          `BT ${cr} ${cg} ${cb} rg /${font} ${size} Tf ${this.margin} ${y} Td ${this.str(l[i] ?? '')} Tj ET`,
        );
      if (r[i])
        this.ops.push(
          `BT ${cr} ${cg} ${cb} rg /${font} ${size} Tf ${(this.margin + half + 16).toFixed(2)} ${y} Td ${this.str(r[i] ?? '')} Tj ET`,
        );
    }
    this.y -= rows * lh + (o.gap ?? size * 0.6);
  }

  rule(): void {
    this.ensure(8);
    this.ops.push(
      `0.08 0.094 0.114 RG 1 w ${this.margin} ${this.y.toFixed(2)} m ${(this.width - this.margin).toFixed(2)} ${this.y.toFixed(2)} l S`,
    );
    this.y -= 10;
  }

  /** Serialises the document (PDF 1.4, uncompressed, deterministic apart from the given date). */
  toBuffer(created = new Date()): ArrayBuffer {
    const objects: string[] = [];
    const add = (body: string): number => {
      objects.push(body);
      return objects.length; // 1-based object number
    };
    const diffs = `[128 ${this.enc.glyphAt.map((g) => `/${g}`).join(' ')}]`;
    const encodingObj = add(
      `<< /Type /Encoding /BaseEncoding /WinAnsiEncoding /Differences ${diffs} >>`,
    );
    const lastCode = 128 + this.enc.glyphAt.length - 1;
    const f1 = add(
      `<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /FirstChar 32 /LastChar ${lastCode} /Widths ${this.widthsArray(false)} /Encoding ${encodingObj} 0 R >>`,
    );
    const f2 = add(
      `<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /FirstChar 32 /LastChar ${lastCode} /Widths ${this.widthsArray(true)} /Encoding ${encodingObj} 0 R >>`,
    );
    const pagesPlaceholder = add(''); // filled later
    const pageIds: number[] = [];
    for (const ops of this.pages) {
      const stream = ops.join('\n');
      const contentId = add(
        `<< /Length ${Buffer.byteLength(stream, 'latin1')} >>\nstream\n${stream}\nendstream`,
      );
      pageIds.push(
        add(
          `<< /Type /Page /Parent ${pagesPlaceholder} 0 R /MediaBox [0 0 ${this.width} ${this.height}] /Resources << /Font << /F1 ${f1} 0 R /F2 ${f2} 0 R >> >> /Contents ${contentId} 0 R >>`,
        ),
      );
    }
    objects[pagesPlaceholder - 1] =
      `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageIds.length} >>`;
    const catalog = add(
      `<< /Type /Catalog /Pages ${pagesPlaceholder} 0 R${this.meta.lang ? ` /Lang (${this.meta.lang})` : ''} >>`,
    );
    const d = created.toISOString().replace(/[-:T]/g, '').slice(0, 14);
    const info = add(
      `<< /Title ${this.str(this.meta.title)} /Author ${this.str(this.meta.author)}${this.meta.subject ? ` /Subject ${this.str(this.meta.subject)}` : ''} /Producer (Terra Energia mini-pdf) /CreationDate (D:${d}Z) >>`,
    );

    let out = '%PDF-1.4\n%âãÏÓ\n';
    const offsets: number[] = [];
    objects.forEach((body, i) => {
      offsets.push(Buffer.byteLength(out, 'latin1'));
      out += `${i + 1} 0 obj\n${body}\nendobj\n`;
    });
    const xref = Buffer.byteLength(out, 'latin1');
    out += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
    for (const off of offsets) out += `${String(off).padStart(10, '0')} 00000 n \n`;
    out += `trailer\n<< /Size ${objects.length + 1} /Root ${catalog} 0 R /Info ${info} 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
    const buf = Buffer.from(out, 'latin1');
    return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer;
  }
}
