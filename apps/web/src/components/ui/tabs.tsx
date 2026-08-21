'use client';

import * as React from 'react';
import { cn } from '@/lib/cn';

/**
 * WAI-ARIA tabs with roving tabindex and automatic activation:
 *  - Left/Right (or Up/Down when vertical) move focus and select
 *  - Home/End jump to first/last
 *  - only the active tab is in the tab order; Tab moves into the panel
 * Uncontrolled via defaultValue or controlled via value/onValueChange.
 */

interface TabsContextValue {
  value: string;
  setValue: (value: string) => void;
  baseId: string;
  orientation: 'horizontal' | 'vertical';
  register: (value: string, element: HTMLButtonElement | null) => void;
  focusRelative: (from: string, delta: number | 'first' | 'last') => void;
}

const TabsContext = React.createContext<TabsContextValue | null>(null);

function useTabsContext(component: string): TabsContextValue {
  const ctx = React.useContext(TabsContext);
  if (!ctx) throw new Error(`${component} must be used inside <Tabs>`);
  return ctx;
}

export interface TabsProps {
  defaultValue?: string;
  value?: string;
  onValueChange?: (value: string) => void;
  orientation?: 'horizontal' | 'vertical';
  className?: string;
  children: React.ReactNode;
}

export function Tabs({
  defaultValue,
  value,
  onValueChange,
  orientation = 'horizontal',
  className,
  children,
}: TabsProps) {
  const [internal, setInternal] = React.useState(defaultValue ?? '');
  const isControlled = value !== undefined;
  const current = isControlled ? value : internal;
  const baseId = React.useId();
  const order = React.useRef<string[]>([]);
  const elements = React.useRef(new Map<string, HTMLButtonElement>());

  const setValue = React.useCallback(
    (next: string) => {
      if (!isControlled) setInternal(next);
      onValueChange?.(next);
    },
    [isControlled, onValueChange],
  );

  const register = React.useCallback((tabValue: string, element: HTMLButtonElement | null) => {
    if (element) {
      elements.current.set(tabValue, element);
      if (!order.current.includes(tabValue)) order.current.push(tabValue);
    } else {
      elements.current.delete(tabValue);
      order.current = order.current.filter((v) => v !== tabValue);
    }
  }, []);

  const focusRelative = React.useCallback(
    (from: string, delta: number | 'first' | 'last') => {
      const list = order.current;
      if (list.length === 0) return;
      let index: number;
      if (delta === 'first') index = 0;
      else if (delta === 'last') index = list.length - 1;
      else index = (list.indexOf(from) + delta + list.length) % list.length;
      const next = list[index];
      if (!next) return;
      elements.current.get(next)?.focus();
      setValue(next);
    },
    [setValue],
  );

  const ctx = React.useMemo<TabsContextValue>(
    () => ({ value: current, setValue, baseId, orientation, register, focusRelative }),
    [current, setValue, baseId, orientation, register, focusRelative],
  );

  return (
    <TabsContext.Provider value={ctx}>
      <div
        className={cn(orientation === 'vertical' && 'flex gap-6', className)}
        data-orientation={orientation}
      >
        {children}
      </div>
    </TabsContext.Provider>
  );
}

export function TabList({ className, children, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  const { orientation } = useTabsContext('TabList');
  return (
    <div
      role="tablist"
      aria-orientation={orientation}
      className={cn(
        orientation === 'horizontal'
          ? 'flex gap-1 overflow-x-auto overflow-y-hidden border-b border-border'
          : 'flex flex-col gap-1 border-r border-border pr-2',
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  );
}

export interface TabProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'value'> {
  value: string;
}

export function Tab({ value, className, children, ...rest }: TabProps) {
  const ctx = useTabsContext('Tab');
  const selected = ctx.value === value;
  const ref = React.useCallback(
    (el: HTMLButtonElement | null) => ctx.register(value, el),
    [ctx, value],
  );

  const onKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    const horizontal = ctx.orientation === 'horizontal';
    const prevKey = horizontal ? 'ArrowLeft' : 'ArrowUp';
    const nextKey = horizontal ? 'ArrowRight' : 'ArrowDown';
    if (event.key === prevKey) ctx.focusRelative(value, -1);
    else if (event.key === nextKey) ctx.focusRelative(value, 1);
    else if (event.key === 'Home') ctx.focusRelative(value, 'first');
    else if (event.key === 'End') ctx.focusRelative(value, 'last');
    else return;
    event.preventDefault();
  };

  return (
    <button
      ref={ref}
      type="button"
      role="tab"
      id={`${ctx.baseId}-tab-${value}`}
      aria-selected={selected}
      aria-controls={`${ctx.baseId}-panel-${value}`}
      tabIndex={selected ? 0 : -1}
      onClick={() => ctx.setValue(value)}
      onKeyDown={onKeyDown}
      className={cn(
        'relative -mb-px whitespace-nowrap px-4 py-3 text-base font-semibold text-steel transition-colors duration-150',
        'hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-frost',
        ctx.orientation === 'horizontal'
          ? 'border-b-2 border-transparent aria-selected:border-ink aria-selected:text-ink'
          : 'rounded text-left aria-selected:bg-surface aria-selected:text-ink',
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

export interface TabPanelProps extends React.HTMLAttributes<HTMLDivElement> {
  value: string;
  /** Keep the panel mounted while hidden (e.g. to preserve form state). */
  forceMount?: boolean;
}

export function TabPanel({ value, forceMount, className, children, ...rest }: TabPanelProps) {
  const ctx = useTabsContext('TabPanel');
  const selected = ctx.value === value;
  if (!selected && !forceMount) return null;
  return (
    <div
      role="tabpanel"
      id={`${ctx.baseId}-panel-${value}`}
      aria-labelledby={`${ctx.baseId}-tab-${value}`}
      hidden={!selected}
      tabIndex={0}
      className={cn(
        'py-6 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-frost',
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  );
}
