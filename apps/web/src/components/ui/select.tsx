'use client';

import * as React from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/cn';
import { controlClassName, useControlProps } from './field';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps extends Omit<
  React.SelectHTMLAttributes<HTMLSelectElement>,
  'children'
> {
  options: ReadonlyArray<SelectOption>;
  /** Placeholder option, disabled and selected when value is empty. */
  placeholder?: string;
}

/**
 * Native <select>: the most robust and accessible choice for short option lists
 * (keyboard, screen readers, mobile pickers all work without custom code). The open list is styled
 * in globals.css through `appearance: base-select`; other browsers show their own list.
 */
export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { className, options, placeholder, id, required, disabled, defaultValue, value, ...rest },
  ref,
) {
  const control = useControlProps({
    id,
    required,
    disabled,
    'aria-describedby': rest['aria-describedby'],
    'aria-invalid': rest['aria-invalid'],
  });
  const isControlled = value !== undefined;
  return (
    <div className="relative">
      <select
        ref={ref}
        {...rest}
        value={value}
        defaultValue={isControlled ? undefined : (defaultValue ?? (placeholder ? '' : undefined))}
        id={control.id}
        required={control.required}
        disabled={control.disabled}
        aria-describedby={control['aria-describedby']}
        aria-invalid={control['aria-invalid']}
        className={cn(controlClassName, 'h-12 pr-10', className)}
      >
        {placeholder ? (
          <option value="" disabled>
            {placeholder}
          </option>
        ) : null}
        {options.map((option) => (
          <option key={option.value} value={option.value} disabled={option.disabled}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown
        className="pointer-events-none absolute inset-y-0 right-3 my-auto size-5 text-steel"
        aria-hidden="true"
        strokeWidth={1.5}
      />
    </div>
  );
});
