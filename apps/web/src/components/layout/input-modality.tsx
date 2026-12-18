'use client';

import { useEffect } from 'react';

const NAVIGATION_KEYS = new Set([
  'Tab',
  'Escape',
  'Enter',
  ' ',
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'Home',
  'End',
]);

/** Records on <html data-input> how the visitor navigates; globals.css shows focus rings by it. */
export function InputModality() {
  useEffect(() => {
    const root = document.documentElement;
    const set = (mode: 'pointer' | 'keyboard') => {
      if (root.dataset.input !== mode) root.dataset.input = mode;
    };
    const onKey = (e: KeyboardEvent) => {
      // Typing on a phone's on-screen keyboard is not keyboard navigation.
      const typing = e.target instanceof Element && e.target.matches('input, textarea');
      if (e.key === 'Tab' || (!typing && NAVIGATION_KEYS.has(e.key))) set('keyboard');
    };
    const onPointer = () => set('pointer');
    set('pointer');
    window.addEventListener('keydown', onKey, true);
    window.addEventListener('pointerdown', onPointer, true);
    return () => {
      window.removeEventListener('keydown', onKey, true);
      window.removeEventListener('pointerdown', onPointer, true);
    };
  }, []);
  return null;
}
