'use client';

import * as React from 'react';
import { cn } from '@/lib/cn';
import { controlClassName, useControlProps } from './field';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  /** Unit or icon rendered inside the control on the right, e.g. "m²". */
  suffix?: React.ReactNode;
  /** Use the data style (equal-width figures), e.g. for numbers, SKU, IBAN. */
  data?: boolean;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(function Input(
  { className, suffix, data, id, required, disabled, ...rest },
  ref,
) {
  const control = useControlProps({
    id,
    required,
    disabled,
    'aria-describedby': rest['aria-describedby'],
    'aria-invalid': rest['aria-invalid'],
  });

  const input = (
    <input
      ref={ref}
      {...rest}
      id={control.id}
      required={control.required}
      disabled={control.disabled}
      aria-describedby={control['aria-describedby']}
      aria-invalid={control['aria-invalid']}
      className={cn(controlClassName, 'h-12', data && 'data', suffix && 'pr-12', className)}
    />
  );

  if (!suffix) return input;

  return (
    <div className="relative">
      {input}
      <span
        className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-steel data"
        aria-hidden="true"
      >
        {suffix}
      </span>
    </div>
  );
});
