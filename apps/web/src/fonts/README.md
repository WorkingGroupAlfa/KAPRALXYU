# Self-hosted, subsetted web fonts

| Role                       | Family                  | Files                                              |
| -------------------------- | ----------------------- | -------------------------------------------------- |
| Headings, prices           | Libre Franklin 600      | `libre-franklin-600[-cyrillic].woff2`              |
| Body text, labels, numbers | Source Sans 3 400 / 600 | `source-sans-3-{400,600}[-cyrillic].woff2`         |
| The wordmark (`logo.tsx`)  | Archivo 700             | `archivo-700-wordmark.woff2` (letters of the name) |

All are under the SIL Open Font License 1.1.

- **Why Libre Franklin:** same American-grotesque build as Archivo, but with Cyrillic. Archivo has none,
  so Ukrainian headings used to fall back to a system font in the middle of a line.
- **Why no separate data face:** Source Sans 3 digits all have the same width by default, so prices, SKUs
  and kW/dB values align without a monospace font.
- The base files cover Latin + Latin Extended-A (Slovak, Czech, German, Hungarian, Polish), typographic
  punctuation, €, arrows and sub/superscripts; they are preloaded.
- The `-cyrillic` files cover Ukrainian and carry a `unicode-range`, so only pages with Cyrillic text
  fetch them.

Loaded through `next/font/local` (`apps/web/src/lib/fonts.ts`). Regenerate (Python 3,
`pip install fonttools brotli`): `python scripts/subset-fonts.py` downloads the current static instances
from Google Fonts and rewrites the `.woff2` files here.
