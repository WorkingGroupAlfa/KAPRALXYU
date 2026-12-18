'use client';

import * as React from 'react';
import { CircleAlert } from 'lucide-react';
import { cn } from '@/lib/cn';

/**
 * Field = label + control + hint + error, wired with ids so that:
 *  - the <label> is programmatically associated (htmlFor)
 *  - hint and error are announced via aria-describedby
 *  - the control carries aria-invalid when there is an error
 * Controls receive these props through the FieldContext (see Input/Select/Textarea).
 */

interface FieldContextValue {
  id: string;
  hintId?: string;
  errorId?: string;
  invalid: boolean;
  required: boolean;
  disabled: boolean;
}

const FieldContext = React.createContext<FieldContextValue | null>(null);

export function useFieldContext(): FieldContextValue | null {
  return React.useContext(FieldContext);
}

/** Returns the aria attributes a control should spread, merging with explicit props. */
export function useControlProps(props: {
  id?: string;
  'aria-describedby'?: string;
  'aria-invalid'?: React.AriaAttributes['aria-invalid'];
  required?: boolean;
  disabled?: boolean;
}) {
  const field = useFieldContext();
  const generatedId = React.useId();
  const id = props.id ?? field?.id ?? generatedId;
  const describedBy =
    [props['aria-describedby'], field?.errorId, field?.hintId].filter(Boolean).join(' ') ||
    undefined;
  return {
    id,
    'aria-describedby': describedBy,
    'aria-invalid': props['aria-invalid'] ?? (field?.invalid ? true : undefined),
    required: props.required ?? field?.required,
    disabled: props.disabled ?? field?.disabled,
    invalid: Boolean(props['aria-invalid']) || Boolean(field?.invalid),
  };
}

export interface FieldProps {
  label: React.ReactNode;
  /** Explanation under the control, e.g. why we need a phone number. */
  hint?: React.ReactNode;
  /** Error text: explains the cause and how to fix it. */
  error?: React.ReactNode;
  required?: boolean;
  disabled?: boolean;
  /** Renders "(nepovinné)"-style suffix after the label. */
  optionalLabel?: string;
  id?: string;
  className?: string;
  children: React.ReactNode;
}

export function Field({
  label,
  hint,
  error,
  required = false,
  disabled = false,
  optionalLabel,
  id,
  className,
  children,
}: FieldProps) {
  const generatedId = React.useId();
  const controlId = id ?? generatedId;
  const hintId = hint ? `${controlId}-hint` : undefined;
  const errorId = error ? `${controlId}-error` : undefined;

  const value = React.useMemo<FieldContextValue>(
    () => ({ id: controlId, hintId, errorId, invalid: Boolean(error), required, disabled }),
    [controlId, hintId, errorId, error, required, disabled],
  );

  return (
    <FieldContext.Provider value={value}>
      <div className={cn('flex flex-col gap-1.5', className)}>
        <label htmlFor={controlId} className="text-sm font-semibold text-ink">
          {label}
          {!required && optionalLabel ? (
            <span className="ml-1 font-normal text-steel">({optionalLabel})</span>
          ) : null}
        </label>
        {children}
        {hint ? (
          <p id={hintId} className="text-sm text-steel">
            {hint}
          </p>
        ) : null}
        {error ? (
          <p id={errorId} className="flex items-start gap-1.5 text-sm text-error" role="alert">
            <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" strokeWidth={1.5} />
            <span>{error}</span>
          </p>
        ) : null}
      </div>
    </FieldContext.Provider>
  );
}

/**
 * Focus thickens the field's own border instead of drawing a second frame around it. One colour for
 * both: blue, or red while the value is wrong.
 */
export const fieldFocusClassName =
  'transition-[border-color,box-shadow] duration-150 [--field:var(--frost)] aria-[invalid=true]:[--field:var(--error)] ' +
  'focus-visible:outline-transparent focus-visible:border-(--field) focus-visible:shadow-[inset_0_0_0_1px_var(--field)]';

/** Shared control chrome for Input/Select/Textarea. */
export const controlClassName =
  // `min-w-0` matters: a <select> is otherwise as wide as its longest option and a text input as
  // wide as its `size`, which pushes narrow layouts (320 px) sideways.
  'w-full min-w-0 max-w-full rounded border bg-paper px-3 text-base text-ink placeholder:text-steel/80 ' +
  'border-border-strong hover:border-ink ' +
  'disabled:cursor-not-allowed disabled:bg-surface disabled:text-steel disabled:hover:border-border-strong ' +
  'aria-[invalid=true]:border-error aria-[invalid=true]:hover:border-error ' +
  fieldFocusClassName;
