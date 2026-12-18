#!/usr/bin/env python3
"""Download the brand fonts from Google Fonts and subset them for the storefront (see apps/web/src/fonts/README.md).
Dev tooling only — not part of the runtime. Requires: pip install fonttools brotli
"""
import os, re, subprocess, sys, tempfile, urllib.request

from fontTools.ttLib import TTFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'apps', 'web', 'src', 'fonts')
# Latin, Latin-1, Latin Extended-A (sk/cs/de/hu/pl), carons/accents, punctuation, €, sub/superscripts, arrows, math.
LATIN = (
    'U+0020-007E,U+00A0-00FF,U+0100-017F,U+02C6,U+02C7,U+02D8-02DD,U+2009,U+2010-2011,U+2013-2014,U+2018-201A,U+201C-201E,'
    'U+2020-2022,U+2026,U+202F,U+2030,U+2039-203A,U+2044,U+2074,U+2080-2089,U+20AC,U+2113,U+2116,U+2122,U+2126,'
    'U+2190-2199,U+2212,U+2215,U+2248,U+2260,U+2264-2265,U+FB01-FB02'
)
# Ukrainian (plus the rest of the basic block, which names may contain) and ₴.
# Keep in sync with the unicode-range values in apps/web/src/lib/fonts.ts.
CYRILLIC = 'U+0401,U+0404,U+0406-0407,U+0410-044F,U+0451,U+0454,U+0456-0457,U+0490-0491,U+20B4'
# Only the letters of the wordmark, in both spellings.
WORDMARK = ','.join(f'U+{ord(c):04X}' for c in sorted(set('TERRA ENERGIA Terra Energia')))
FONTS = [
    ('archivo-700-wordmark', 'Archivo:wght@700', WORDMARK),
    ('libre-franklin-600', 'Libre+Franklin:wght@600', LATIN),
    ('libre-franklin-600-cyrillic', 'Libre+Franklin:wght@600', CYRILLIC),
    ('source-sans-3-400', 'Source+Sans+3:wght@400', LATIN),
    ('source-sans-3-400-cyrillic', 'Source+Sans+3:wght@400', CYRILLIC),
    ('source-sans-3-600', 'Source+Sans+3:wght@600', LATIN),
    ('source-sans-3-600-cyrillic', 'Source+Sans+3:wght@600', CYRILLIC),
]

# Non-breaking forms drawn with the glyph of their plain form when a font lacks them (Libre Franklin does),
# otherwise one character in a heading would come from a system font.
ALIASES = {0x2011: 0x002D, 0x202F: 0x00A0}

def add_aliases(path: str) -> None:
    font = TTFont(path)
    for table in font['cmap'].tables:
        if table.isUnicode():
            for missing, plain in ALIASES.items():
                if missing not in table.cmap and plain in table.cmap:
                    table.cmap[missing] = table.cmap[plain]
    font.save(path)

def css(url: str) -> str:
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})  # bare UA → full TTF
    return urllib.request.urlopen(req).read().decode()

def main() -> None:
    os.makedirs(OUT, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        for name, family, unicodes in FONTS:
            urls = re.findall(r'url\(([^)]+\.ttf)\)', css(f'https://fonts.googleapis.com/css2?family={family}'))
            if not urls:
                sys.exit(f'no TTF for {family}')
            ttf = os.path.join(tmp, f'{name}.ttf')
            open(ttf, 'wb').write(urllib.request.urlopen(urls[0]).read())
            if unicodes == LATIN:
                add_aliases(ttf)
            out = os.path.join(OUT, f'{name}.woff2')
            subprocess.run(['pyftsubset', ttf, f'--unicodes={unicodes}', '--flavor=woff2', '--layout-features=*',
                            '--no-hinting', '--desubroutinize', f'--output-file={out}'], check=True)
            print(name, os.path.getsize(out), 'bytes')

if __name__ == '__main__':
    main()
