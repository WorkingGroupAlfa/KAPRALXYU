import * as React from 'react';
import { Loader2 } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/cn';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'ember';
export type ButtonSize = 'sm' | 'md' | 'lg';

// Labels wrap instead of forcing the layout wider (Slovak/German CTAs are long: on a 320 px screen
// "Objednať s povinnosťou platby" alone was 329 px). Heights are minimums so a wrapped label grows
// the button instead of spilling out of it.
const base =
  'inline-flex max-w-full items-center justify-center gap-2 rounded font-body font-semibold text-center no-underline select-none ' +
  'disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:cursor-not-allowed aria-disabled:opacity-50 ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-frost';

// Filled buttons only: the others take their pace from link-fill / press-box.
const filled = 'transition-[background-color,border-color,color,scale] duration-400 ease-in-out ';

const variants: Record<ButtonVariant, string> = {
  primary:
    filled +
    'bg-frost text-paper border border-frost hover:bg-frost-strong hover:border-frost-strong',
  ember:
    filled +
    'bg-ember text-paper border border-ember hover:bg-ember-strong hover:border-ember-strong',
  secondary: 'bg-paper text-ink border border-border-strong press-box',
  ghost: 'bg-transparent text-ink border border-transparent link-fill',
  danger: filled + 'bg-paper text-error border border-error hover:bg-error-tint',
};

const sizes: Record<ButtonSize, string> = {
  sm: 'min-h-9 px-3 py-1.5 text-sm',
  md: 'min-h-12 px-5 py-2 text-base',
  lg: 'min-h-14 px-6 py-2.5 text-lg',
};

export function buttonClassName(
  variant: ButtonVariant = 'primary',
  size: ButtonSize = 'md',
  className?: string,
): string {
  return cn(base, variants[variant], sizes[size], className);
}

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Shows a spinner and blocks interaction; label stays visible so width does not jump. */
  loading?: boolean;
  fullWidth?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'primary',
    size = 'md',
    loading = false,
    fullWidth,
    className,
    children,
    disabled,
    type = 'button',
    ...rest
  },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={cn(buttonClassName(variant, size), fullWidth && 'w-full', className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading ? (
        <Loader2 className="size-4 animate-spin" aria-hidden="true" strokeWidth={1.5} />
      ) : null}
      {children}
    </button>
  );
});

type LinkHref = React.ComponentProps<typeof Link>['href'];

export interface ButtonLinkProps extends Omit<
  React.ComponentProps<typeof Link>,
  'href' | 'className'
> {
  href: LinkHref;
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  className?: string;
}

/** Link styled as a button. Use for navigation; use <Button> for actions. */
export function ButtonLink({
  variant = 'primary',
  size = 'md',
  fullWidth,
  className,
  ...rest
}: ButtonLinkProps) {
  return (
    <Link
      className={cn(buttonClassName(variant, size), fullWidth && 'w-full', className)}
      {...rest}
    />
  );
}
