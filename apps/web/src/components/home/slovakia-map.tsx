/**
 * Simplified outline of Slovakia (line drawing, --steel 1.5px) with the service zone filled.
 * Geometry is a hand-simplified polygon of the national border in a 400×220 viewBox;
 * the service zone polygon marks the western part (Bratislava/Trnava/Nitra region) — REVIEW: company data.
 */
const CITIES = [
  { name: 'Bratislava', x: 44, y: 126 },
  { name: 'Trnava', x: 82, y: 110 },
  { name: 'Nitra', x: 126, y: 122 },
  { name: 'Banská Bystrica', x: 238, y: 96 },
  { name: 'Košice', x: 330, y: 104 },
] as const;

export function SlovakiaMap({ caption, className }: { caption: string; className?: string }) {
  return (
    <figure className={className}>
      <div className="relative">
        <svg viewBox="0 0 400 220" role="img" aria-label={caption} className="w-full text-steel">
          {/* Country outline */}
          <path
            d="M18 118 L34 96 L52 88 L74 74 L96 70 L118 58 L142 52 L166 42 L192 40 L214 34 L238 30 L262 32 L286 26 L310 30 L334 40 L356 52 L378 66 L388 84 L382 104 L366 118 L346 132 L322 140 L298 150 L272 156 L246 162 L222 168 L198 172 L172 176 L146 178 L120 176 L96 172 L72 164 L50 154 L34 140 L22 130 Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          {/* Service zone (west) */}
          <path
            d="M18 118 L34 96 L52 88 L74 74 L96 70 L118 58 L142 52 L150 100 L146 140 L140 178 L120 176 L96 172 L72 164 L50 154 L34 140 L22 130 Z"
            fill="currentColor"
            fillOpacity="0.14"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          {/* City markers — labels are HTML below so they never scale under 11px on phones */}
          <g fill="currentColor">
            {CITIES.map((c) => (
              <circle key={c.name} cx={c.x} cy={c.y} r="2.5" />
            ))}
          </g>
        </svg>
        {CITIES.map((c) => (
          <span
            key={c.name}
            aria-hidden="true"
            className="font-data pointer-events-none absolute -translate-y-1/2 whitespace-nowrap text-xs leading-none text-steel"
            style={{ left: `${((c.x + 6) / 400) * 100}%`, top: `${(c.y / 220) * 100}%` }}
          >
            {c.name}
          </span>
        ))}
      </div>
      <figcaption className="mt-2 text-sm text-steel">{caption}</figcaption>
    </figure>
  );
}
