import localFont from 'next/font/local';

/**
 * Three roles, three families — self-hosted, subsetted woff2 (see src/fonts/README.md).
 * latin-ext glyphs are included so Slovak and German diacritics never fall back mid-word.
 * The display and body faces are preloaded (~80 KB total); the data face loads on first use.
 */
export const archivo = localFont({
  src: [
    { path: '../fonts/archivo-600.woff2', weight: '600', style: 'normal' },
    { path: '../fonts/archivo-700.woff2', weight: '700', style: 'normal' },
  ],
  display: 'swap',
  variable: '--font-archivo',
  adjustFontFallback: 'Arial',
});

export const sourceSans = localFont({
  src: [
    { path: '../fonts/source-sans-3-400.woff2', weight: '400', style: 'normal' },
    { path: '../fonts/source-sans-3-600.woff2', weight: '600', style: 'normal' },
    { path: '../fonts/source-sans-3-700.woff2', weight: '700', style: 'normal' },
  ],
  display: 'swap',
  variable: '--font-source-sans',
  adjustFontFallback: 'Arial',
});

export const plexMono = localFont({
  src: [{ path: '../fonts/ibm-plex-mono-400.woff2', weight: '400', style: 'normal' }],
  display: 'swap',
  preload: false,
  variable: '--font-plex-mono',
  adjustFontFallback: 'Arial',
});

export const fontClassNames = `${archivo.variable} ${sourceSans.variable} ${plexMono.variable}`;
