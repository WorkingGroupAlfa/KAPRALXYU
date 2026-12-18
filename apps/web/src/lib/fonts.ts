import localFont from 'next/font/local';

/**
 * Two families, self-hosted as subsetted woff2 (see src/fonts/README.md): Libre Franklin for headings
 * and prices, Source Sans 3 for everything else including numbers (its digits are equal-width).
 * The Latin files (incl. latin-ext for Slovak and German) are preloaded. Cyrillic lives in separate
 * families with a `unicode-range`, so only pages that contain Cyrillic fetch them. In the font stacks
 * (globals.css) they come first: next/font puts its metric-matched Arial fallback into the Latin
 * variable, and Arial would otherwise win for Cyrillic letters.
 *
 * next/font needs literal values, so the range is repeated (same as CYRILLIC in scripts/subset-fonts.py).
 */
export const libreFranklin = localFont({
  src: [{ path: '../fonts/libre-franklin-600.woff2', weight: '600', style: 'normal' }],
  display: 'swap',
  variable: '--font-libre-franklin',
  adjustFontFallback: 'Arial',
});

export const libreFranklinCyrillic = localFont({
  src: [{ path: '../fonts/libre-franklin-600-cyrillic.woff2', weight: '600', style: 'normal' }],
  display: 'swap',
  preload: false,
  variable: '--font-libre-franklin-cyrillic',
  adjustFontFallback: false,
  declarations: [
    {
      prop: 'unicode-range',
      value:
        'U+0401, U+0404, U+0406-0407, U+0410-044F, U+0451, U+0454, U+0456-0457, U+0490-0491, U+20B4',
    },
  ],
});

export const sourceSans = localFont({
  src: [
    { path: '../fonts/source-sans-3-400.woff2', weight: '400', style: 'normal' },
    { path: '../fonts/source-sans-3-600.woff2', weight: '600', style: 'normal' },
  ],
  display: 'swap',
  variable: '--font-source-sans',
  adjustFontFallback: 'Arial',
});

export const sourceSansCyrillic = localFont({
  src: [
    { path: '../fonts/source-sans-3-400-cyrillic.woff2', weight: '400', style: 'normal' },
    { path: '../fonts/source-sans-3-600-cyrillic.woff2', weight: '600', style: 'normal' },
  ],
  display: 'swap',
  preload: false,
  variable: '--font-source-sans-cyrillic',
  adjustFontFallback: false,
  declarations: [
    {
      prop: 'unicode-range',
      value:
        'U+0401, U+0404, U+0406-0407, U+0410-044F, U+0451, U+0454, U+0456-0457, U+0490-0491, U+20B4',
    },
  ],
});

/** The wordmark keeps its original letterforms: a tiny file with only the letters of the name. */
export const wordmark = localFont({
  src: [{ path: '../fonts/archivo-700-wordmark.woff2', weight: '700', style: 'normal' }],
  display: 'swap',
  variable: '--font-archivo-wordmark',
  adjustFontFallback: 'Arial',
});

export const fontClassNames = [
  libreFranklin,
  libreFranklinCyrillic,
  sourceSans,
  sourceSansCyrillic,
  wordmark,
]
  .map((font) => font.variable)
  .join(' ');
