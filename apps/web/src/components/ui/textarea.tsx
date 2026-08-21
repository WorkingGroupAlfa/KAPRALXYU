'use client';

import * as React from 'react';
import { cn } from '@/lib/cn';
import { controlClassName, useControlProps } from './field';

export type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement>;

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { className, id, required, disabled, rows = 4, ...rest },
  ref,
) {
  const control = useControlProps({
    id,
    required,
    disabled,
    'aria-describedby': rest['aria-describedby'],
    'aria-invalid': rest['aria-invalid'],
  });
  return (
    <textarea
      ref={ref}
      rows={rows}
      {...rest}
      id={control.id}
      required={control.required}
      disabled={control.disabled}
      aria-describedby={control['aria-describedby']}
      aria-invalid={control['aria-invalid']}
      className={cn(controlClassName, 'min-h-24 py-3 leading-relaxed', className)}
    />
  );
});
