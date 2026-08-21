'use client';

import * as React from 'react';
import { X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/cn';
import { Button } from './button';

/**
 * Modal dialog on top of the native <dialog> element:
 *  - showModal() gives focus trap, inert background, Esc to close and focus return for free
 *  - aria-modal + aria-labelledby wired to the title
 *  - body scroll is locked while open
 *  - clicking the backdrop closes (click target === dialog element)
 * Controlled: pass `open` and `onOpenChange`.
 */

export interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: React.ReactNode;
  description?: React.ReactNode;
  children?: React.ReactNode;
  footer?: React.ReactNode;
  /** Widths: sm 420px, md 640px, lg 880px. */
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  /** Element to focus on open; defaults to the first focusable element in the dialog. */
  initialFocusRef?: React.RefObject<HTMLElement | null>;
  /** Internal: extra classes on the <dialog> for sheet variants. */
  dialogClassName?: string;
}

const sizes = { sm: 'sm:max-w-[420px]', md: 'sm:max-w-[640px]', lg: 'sm:max-w-[880px]' } as const;

export function Dialog({
  open,
  onOpenChange,
  title,
  description,
  children,
  footer,
  size = 'md',
  className,
  initialFocusRef,
  dialogClassName,
}: DialogProps) {
  const t = useTranslations('common');
  const ref = React.useRef<HTMLDialogElement>(null);
  const titleId = React.useId();
  const descriptionId = React.useId();

  React.useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      document.body.style.overflow = 'hidden';
      const target =
        initialFocusRef?.current ?? dialog.querySelector<HTMLElement>('[data-autofocus]');
      target?.focus();
    } else if (!open && dialog.open) {
      dialog.close();
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [open, initialFocusRef]);

  const handleClose = React.useCallback(() => {
    document.body.style.overflow = '';
    onOpenChange(false);
  }, [onOpenChange]);

  return (
    <dialog
      ref={ref}
      className={cn('ui-dialog m-auto w-full', sizes[size], dialogClassName)}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      aria-modal="true"
      onClose={handleClose}
      onCancel={(event) => {
        event.preventDefault();
        handleClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) handleClose();
      }}
    >
      <div className={cn('flex max-h-[85dvh] flex-col', className)}>
        {/* div, not <header>: a banner landmark inside a dialog nests landmarks (axe: landmark-banner-is-top-level). */}
        <div className="flex items-start justify-between gap-4 border-b border-border px-6 py-4">
          <div className="min-w-0">
            <h2 id={titleId} className="text-xl">
              {title}
            </h2>
            {description ? (
              <p id={descriptionId} className="mt-1 text-sm text-steel">
                {description}
              </p>
            ) : null}
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClose}
            aria-label={t('close')}
            className="-mr-2 -mt-1 size-10 shrink-0 px-0"
          >
            <X className="size-5" aria-hidden="true" strokeWidth={1.5} />
          </Button>
        </div>
        <div className="overflow-y-auto px-6 py-5">{children}</div>
        {footer ? (
          <footer className="flex flex-wrap justify-end gap-3 border-t border-border px-6 py-4">
            {footer}
          </footer>
        ) : null}
      </div>
    </dialog>
  );
}
