import Image from 'next/image';
import { cn } from '@/lib/cn';
import type { ImageDto } from '@/lib/catalog/products';

/**
 * Product image with a schematic fallback. When the asset has not been uploaded yet
 * (seed placeholder), we draw a line illustration of an indoor unit in --steel, 1.5px,
 * with the [FOTO] caption — never a random stock photo.
 */
export function MediaImage({
  image,
  sizes,
  priority,
  className,
  caption,
  aspect = '4/3',
}: {
  image: ImageDto | null;
  sizes: string;
  priority?: boolean;
  className?: string;
  /** Text under the schematic placeholder, e.g. "[FOTO: Daikin FTXF35E]". */
  caption?: string;
  aspect?: '4/3' | '1/1';
}) {
  const aspectClass = aspect === '1/1' ? 'aspect-square' : 'aspect-[4/3]';
  if (image?.url) {
    return (
      <div className={cn('relative w-full overflow-hidden bg-paper', aspectClass, className)}>
        <Image
          src={image.url}
          alt={image.alt}
          fill
          sizes={sizes}
          priority={priority}
          placeholder={image.blurDataUrl ? 'blur' : 'empty'}
          blurDataURL={image.blurDataUrl ?? undefined}
          className="object-contain"
        />
      </div>
    );
  }
  return (
    <div
      className={cn(
        // percentage padding so the schematic also fits an 64 px thumbnail (a fixed p-6 was wider
        // than the box itself and the drawing spilled out of it)
        'relative flex w-full flex-col items-center justify-center gap-2 bg-surface p-[6%]',
        aspectClass,
        className,
      )}
      role="img"
      aria-label={image?.alt ?? caption ?? ''}
    >
      <IndoorUnitSchematic className="h-auto w-3/5 max-h-[60%] text-steel" />
      {caption ? <span className="data text-center text-xs text-steel">{caption}</span> : null}
    </div>
  );
}

/** Line drawing of a wall-mounted indoor unit (schematic, 1.5px stroke). */
export function IndoorUnitSchematic({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 240 90"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      className={className}
      aria-hidden="true"
    >
      <rect x="4" y="8" width="232" height="60" rx="8" />
      <path d="M12 52h216" />
      <path d="M20 60c40 6 160 6 200 0" />
      <path d="M40 24h60" strokeLinecap="round" />
      <circle cx="210" cy="30" r="3" />
      <path d="M100 76l-6 10M140 76l6 10" strokeLinecap="round" />
    </svg>
  );
}

/** Line drawing of an outdoor unit. */
export function OutdoorUnitSchematic({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 160 120"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      className={className}
      aria-hidden="true"
    >
      <rect x="6" y="10" width="148" height="96" rx="4" />
      <circle cx="60" cy="58" r="34" />
      <circle cx="60" cy="58" r="6" />
      <path d="M60 24v10M60 82v10M26 58h10M84 58h10" strokeLinecap="round" />
      <path d="M112 30h30M112 42h30M112 54h30M112 66h30M112 78h30" strokeLinecap="round" />
      <path d="M20 106v8M140 106v8" strokeLinecap="round" />
    </svg>
  );
}
