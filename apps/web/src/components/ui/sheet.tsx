'use client';

import * as React from 'react';
import { X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/cn';
import { Button } from './button';

/**
 * Side panel (right on desktop, bottom on mobile) built on <dialog>. Same accessibility
 * guarantees as Dialog: focus trap, Esc, focus return, aria-modal, labelled title.
 * Used for the mobile menu, cart drawer, filters and the mobile order summary.
 */

export interface SheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: React.ReactNode;
  side?: 'right' | 'bottom';
  children?: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
}

export function Sheet({
  open,
  onOpenChange,
  title,
  side = 'right',
  children,
  footer,
  className,
}: SheetProps) {
  const t = useTranslations('common');
  const ref = React.useRef<HTMLDialogElement>(null);
  const titleId = React.useId();

  React.useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      document.body.style.overflow = 'hidden';
    } else if (!open && dialog.open) {
      dialog.close();
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  const handleClose = React.useCallback(() => {
    document.body.style.overflow = '';
    onOpenChange(false);
  }, [onOpenChange]);

  const position =
    side === 'right'
      ? 'ui-sheet-right mr-0 ml-auto my-0 h-dvh max-h-dvh w-full max-w-[420px] rounded-none border-y-0 border-r-0'
      : 'ui-sheet-bottom mb-0 mt-auto mx-auto w-full max-w-none max-h-[85dvh] rounded-t rounded-b-none border-x-0 border-b-0';

  return (
    <dialog
      ref={ref}
      className={cn(position, className)}
      aria-labelledby={titleId}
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
      <div className="flex h-full max-h-[inherit] flex-col">
        {/* div, not <header>: see Dialog — no nested banner landmark. */}
        <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-3">
          <h2 id={titleId} className="text-lg">
            {title}
          </h2>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClose}
            aria-label={t('close')}
            className="-mr-2 size-10 px-0"
          >
            <X className="size-5" aria-hidden="true" strokeWidth={1.5} />
          </Button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>
        {footer ? <footer className="border-t border-border px-5 py-3">{footer}</footer> : null}
      </div>
    </dialog>
  );
}
