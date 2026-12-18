import { getLocale } from 'next-intl/server';
import { cn } from '@/lib/cn';

/**
 * Service zone: 100 km around Bratislava. The base map (borders, Danube, roads, zone rings) is the
 * static /map-service-zone.svg (3 units = 1 km); labels are HTML so they stay readable on phones.
 * Every town listed lies inside the 100 km ring.
 */
const W = 780;
const H = 690;

type Town = { name: string; x: number; y: number; left?: boolean; below?: boolean; minor?: boolean };
const TOWNS: Town[] = [
  { name: 'Trnava', x: 492, y: 272 },
  { name: 'Nitra', x: 603, y: 295 },
  { name: 'Senec', x: 450, y: 324, minor: true },
  { name: 'Pezinok', x: 420, y: 301, minor: true },
  { name: 'Malacky', x: 366, y: 252, minor: true },
  { name: 'Galanta', x: 523, y: 335, minor: true },
  { name: 'Dunajská Streda', x: 499, y: 400, below: true, minor: true },
  { name: 'Piešťany', x: 547, y: 200 },
  { name: 'Senica', x: 443, y: 171 },
  { name: 'Skalica', x: 411, y: 116, minor: true },
  { name: 'Nové Zámky', x: 620, y: 402, below: true },
  { name: 'Komárno', x: 612, y: 476, left: true },
];
const COUNTRIES = [
  { code: 'AT', x: 80, y: 590 },
  { code: 'CZ', x: 110, y: 70 },
  { code: 'HU', x: 400, y: 610 },
  { code: 'SK', x: 690, y: 130 },
];
const RINGS = [
  { km: 50, y: 198 },
  { km: 100, y: 48 },
];

const at = (x: number, y: number) => ({ left: `${(x / W) * 100}%`, top: `${(y / H) * 100}%` });

export async function ServiceZoneMap({
  caption,
  className,
}: {
  caption: string;
  className?: string;
}) {
  const names = new Intl.DisplayNames([await getLocale()], { type: 'region' });
  return (
    <figure className={className}>
      <div
        role="img"
        aria-label={caption}
        className="relative overflow-hidden rounded-lg border border-border"
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- static SVG, nothing to optimise */}
        <img
          src="/map-service-zone.svg"
          alt=""
          width={W}
          height={H}
          loading="lazy"
          decoding="async"
          className="block h-auto w-full"
        />
        <div aria-hidden="true" className="pointer-events-none">
          {COUNTRIES.map((c) => (
            <span
              key={c.code}
              className="absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap text-[0.625rem] font-semibold uppercase tracking-[0.18em] text-steel/80 sm:text-xs"
              style={at(c.x, c.y)}
            >
              {names.of(c.code)}
            </span>
          ))}
          {RINGS.map((r) => (
            <span
              key={r.km}
              className={cn(
                'data absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full px-2 py-1 text-xs font-semibold leading-none',
                r.km === 100 ? 'bg-ember text-paper' : 'bg-paper text-frost-strong',
              )}
              style={at(385, r.y)}
            >
              {r.km} km
            </span>
          ))}
          {TOWNS.map((c) => (
            <span key={c.name} className={cn(c.minor && 'hidden sm:block')}>
              <span
                className="absolute size-2 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-ink bg-paper"
                style={at(c.x, c.y)}
              />
              <span
                className={cn(
                  'absolute whitespace-nowrap text-xs leading-none text-ink [text-shadow:0_0_3px_#fff,0_0_3px_#fff,0_0_3px_#fff]',
                  !c.minor && 'font-semibold',
                  c.below ? '-translate-x-1/2' : '-translate-y-1/2',
                  c.left && '-translate-x-full',
                )}
                style={c.below ? at(c.x, c.y + 11) : at(c.x + (c.left ? -11 : 11), c.y)}
              >
                {c.name}
              </span>
            </span>
          ))}
          <span
            className="absolute size-10 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ember/25 motion-safe:animate-pulse"
            style={at(385, 348)}
          />
          <span
            className="absolute size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-paper bg-ember shadow-md"
            style={at(385, 348)}
          />
          <span
            className="absolute -translate-x-1/2 whitespace-nowrap rounded bg-ink px-2 py-1 font-display text-sm font-semibold leading-none text-paper shadow-md"
            style={at(385, 374)}
          >
            Bratislava
          </span>
        </div>
      </div>
      <figcaption className="mt-3 text-sm text-steel">{caption}</figcaption>
    </figure>
  );
}
