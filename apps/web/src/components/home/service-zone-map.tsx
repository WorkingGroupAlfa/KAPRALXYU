import { getLocale } from 'next-intl/server';
import { cn } from '@/lib/cn';

/**
 * Service zone: the part of Slovakia within 100 km of Bratislava; nothing is served abroad, so the
 * map shows no other country. The shape is the static /map-service-zone-sk.svg (3 units = 1 km);
 * labels are HTML so they stay readable on phones. Every town listed lies inside the zone.
 */
const VIEW = { x: 290, y: 50, w: 540, h: 470 };

/** `label` is the label's centre, for towns where it does not fit to the right of the dot. */
type Town = { name: string; x: number; y: number; label?: [number, number]; minor?: boolean };
const TOWNS: Town[] = [
  { name: 'Skalica', x: 411, y: 116, label: [411, 131], minor: true },
  { name: 'Senica', x: 443, y: 171 },
  { name: 'Piešťany', x: 547, y: 200 },
  { name: 'Malacky', x: 366, y: 252, minor: true },
  { name: 'Trnava', x: 492, y: 272 },
  { name: 'Nitra', x: 603, y: 295 },
  { name: 'Galanta', x: 523, y: 335, minor: true },
  { name: 'Dunajská Streda', x: 499, y: 400, minor: true },
  { name: 'Nové Zámky', x: 620, y: 402, label: [620, 418], minor: true },
  { name: 'Komárno', x: 612, y: 476, label: [604, 460] },
];

const at = (x: number, y: number) => ({
  left: `${((x - VIEW.x) / VIEW.w) * 100}%`,
  top: `${((y - VIEW.y) / VIEW.h) * 100}%`,
});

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
        className="relative overflow-hidden rounded bg-map-abroad"
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- static SVG, nothing to optimise */}
        <img
          src="/map-service-zone-sk.svg"
          alt=""
          width={VIEW.w}
          height={VIEW.h}
          loading="lazy"
          decoding="async"
          className="block h-auto w-full"
        />
        <div aria-hidden="true" className="pointer-events-none leading-none">
          <span
            className="absolute -translate-x-1/2 -translate-y-1/2 text-sm text-steel"
            style={at(745, 190)}
          >
            {names.of('SK')}
          </span>
          {TOWNS.map((c) => (
            <span key={c.name} className={cn('text-paper', c.minor && 'hidden sm:block')}>
              <span
                className="absolute size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-paper"
                style={at(c.x, c.y)}
              />
              <span
                className={cn(
                  'absolute -translate-y-1/2 whitespace-nowrap text-xs sm:text-sm',
                  c.label && '-translate-x-1/2',
                )}
                style={c.label ? at(...c.label) : at(c.x + 8, c.y)}
              >
                {c.name}
              </span>
            </span>
          ))}
          <span
            className="absolute size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-paper bg-ember"
            style={at(385, 348)}
          />
          <span
            className="absolute -translate-y-1/2 whitespace-nowrap text-base font-semibold text-paper sm:text-lg"
            style={at(398, 348)}
          >
            Bratislava
          </span>
        </div>
      </div>
      <figcaption className="mt-4 text-sm text-steel">{caption}</figcaption>
    </figure>
  );
}
