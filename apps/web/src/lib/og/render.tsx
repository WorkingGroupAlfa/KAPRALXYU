import { ImageResponse } from 'next/og';
import type { AppLocale } from '@karpan/shared';
import { siteName, siteUrl } from '@/lib/site';

/**
 * Shared Open Graph image renderer (1200×630) in the site's visual language: paper background,
 * ink type, the frost→ember "temperature axis" as the signature stripe. Fonts are fetched from
 * Google Fonts once per server instance (latin-ext for ľ š ť ž); when the fetch fails the image
 * still renders with the runtime's default sans.
 */
export const OG_SIZE = { width: 1200, height: 630 };
export const OG_CONTENT_TYPE = 'image/png';

const SITE_HOST = siteUrl.replace(/^https?:\/\//, '');
const INK = '#14181D';
const PAPER = '#FFFFFF';
const SURFACE = '#F2F4F6';
const STEEL = '#5B6672';
const FROST = '#1F6FEB';
const EMBER = '#C2410C';

interface FontSpec {
  name: string;
  weight: 400 | 600 | 700;
  css: string;
}

const FONT_SPECS: FontSpec[] = [
  {
    name: 'Archivo',
    weight: 700,
    css: 'https://fonts.googleapis.com/css2?family=Archivo:wght@700',
  },
  {
    name: 'Source Sans 3',
    weight: 400,
    css: 'https://fonts.googleapis.com/css2?family=Source+Sans+3:wght@400',
  },
];

type FontData = { name: string; data: ArrayBuffer; weight: 400 | 600 | 700; style: 'normal' };
let fontsPromise: Promise<FontData[]> | null = null;

async function loadFont(spec: FontSpec): Promise<FontData | null> {
  try {
    // A bare UA makes Google serve one full TTF (incl. latin-ext) instead of woff2 subsets, which Satori cannot read.
    const css = await fetch(spec.css, {
      headers: { 'User-Agent': 'Mozilla/5.0' },
      next: { revalidate: 86_400 },
    }).then((r) => (r.ok ? r.text() : ''));
    const url =
      css.match(/src:\s*url\(([^)]+)\)\s*format\('truetype'\)/)?.[1] ??
      css.match(/url\(([^)]+\.ttf)\)/)?.[1];
    if (!url) return null;
    const data = await fetch(url, { next: { revalidate: 86_400 } }).then((r) =>
      r.ok ? r.arrayBuffer() : null,
    );
    if (!data) return null;
    return { name: spec.name, data, weight: spec.weight, style: 'normal' };
  } catch {
    return null;
  }
}

export function ogFonts(): Promise<FontData[]> {
  fontsPromise ??= Promise.all(FONT_SPECS.map(loadFont)).then((f) =>
    f.filter((x): x is FontData => x !== null),
  );
  return fontsPromise;
}

const LOCALE_LINE: Record<AppLocale, string> = {
  sk: 'Klimatizácie, tepelné čerpadlá a vykurovanie s montážou',
  en: 'Air conditioning, heat pumps and heating with installation',
  de: 'Klimaanlagen, Wärmepumpen und Heizung mit Montage',
  uk: 'Кондиціонери, теплові насоси та опалення з монтажем',
};

export interface OgCardProps {
  locale: AppLocale;
  eyebrow?: string;
  title: string;
  subtitle?: string;
  facts?: string[]; // short data chips (kW, class, price)
  footer?: string;
}

/** Builds the ImageResponse for a card. Kept as plain JSX so every route file stays a few lines. */
export async function ogCard(props: OgCardProps): Promise<ImageResponse> {
  const fonts = await ogFonts();
  const display = fonts.some((f) => f.name === 'Archivo') ? 'Archivo' : 'sans-serif';
  const body = fonts.some((f) => f.name === 'Source Sans 3') ? 'Source Sans 3' : 'sans-serif';
  const title = props.title.length > 90 ? `${props.title.slice(0, 87)}…` : props.title;
  const titleSize = title.length > 60 ? 52 : title.length > 36 ? 62 : 74;
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        background: PAPER,
        color: INK,
        fontFamily: body,
        padding: '56px 64px 48px',
        position: 'relative',
      }}
    >
      {/* Signature temperature axis */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 12,
          display: 'flex',
          background: `linear-gradient(90deg, ${FROST} 0%, ${SURFACE} 50%, ${EMBER} 100%)`,
        }}
      />
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 14 }}>
          <span style={{ fontFamily: display, fontSize: 40, fontWeight: 700, letterSpacing: -1 }}>
            {siteName}
          </span>
          <span style={{ fontSize: 22, color: STEEL }}>{LOCALE_LINE[props.locale]}</span>
        </div>
        {props.eyebrow ? (
          <span
            style={{ fontSize: 20, color: STEEL, textTransform: 'uppercase', letterSpacing: 2 }}
          >
            {props.eyebrow}
          </span>
        ) : null}
      </div>
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          flexGrow: 1,
          justifyContent: 'center',
          gap: 20,
        }}
      >
        <div
          style={{
            fontFamily: display,
            fontSize: titleSize,
            fontWeight: 700,
            lineHeight: 1.08,
            letterSpacing: -1.5,
            display: 'flex',
          }}
        >
          {title}
        </div>
        {props.subtitle ? (
          <div style={{ fontSize: 30, color: STEEL, lineHeight: 1.3, display: 'flex' }}>
            {props.subtitle.length > 140 ? `${props.subtitle.slice(0, 137)}…` : props.subtitle}
          </div>
        ) : null}
        {props.facts && props.facts.length ? (
          <div style={{ display: 'flex', gap: 14, marginTop: 8 }}>
            {props.facts.slice(0, 4).map((f, i) => (
              <span
                key={i}
                style={{
                  display: 'flex',
                  border: `2px solid ${INK}`,
                  borderRadius: 4,
                  padding: '8px 16px',
                  fontSize: 26,
                  fontWeight: 600,
                }}
              >
                {f}
              </span>
            ))}
          </div>
        ) : null}
      </div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderTop: `2px solid ${INK}`,
          paddingTop: 18,
          fontSize: 22,
          color: STEEL,
        }}
      >
        <span>{props.footer ?? SITE_HOST}</span>
        <span style={{ display: 'flex', gap: 24 }}>
          <span>SK</span>
          <span>EN</span>
          <span>DE</span>
        </span>
      </div>
    </div>,
    {
      ...OG_SIZE,
      fonts: fonts.map((f) => ({ name: f.name, data: f.data, weight: f.weight, style: f.style })),
    },
  );
}
