# Self-hosted, subsetted web fonts

Archivo (600, 700), Source Sans 3 (400, 600, 700) and IBM Plex Mono (400) — all under the
SIL Open Font License 1.1 — subsetted to Latin + Latin Extended-A (Slovak, Czech, German, Hungarian,
Polish), typographic punctuation, €, arrows and sub/superscripts. Loaded through `next/font/local`
(`apps/web/src/lib/fonts.ts`); the preloaded set is ~80 KB instead of ~180 KB from Google Fonts,
which is what the LCP budget on 4G needs.

Regenerate (Python 3, `pip install fonttools brotli`): `python scripts/subset-fonts.py` downloads the
current static instances from Google Fonts and rewrites the `.woff2` files here.
