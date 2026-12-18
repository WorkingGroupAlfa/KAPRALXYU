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

const PRESSABLE =
  'a[href], button:not(:disabled), summary, [role="option"], label:has([type="checkbox"], [type="radio"])';
/** A finger that starts a scroll moves within this time, so a scroll does not light up what it touches. */
const PRESS_DELAY = 50;
/** A quick tap still shows the pressed state for this long. */
const PRESS_MIN = 160;
/** The colour stays this long after the finger has left... */
const HOLD_MIN = 350;
/** ...or, on a link, until the address changes, but no longer than this. */
const HOLD_MAX = 2500;
const PRESS_OUT = 600;

/**
 * Touch feedback. :active is unreliable on phones (a short tap may never show it), so the pressed
 * state is data-pressed: "in" under the finger, "held" until the next page is there (nothing is cut
 * off halfway), then "out" while it fades. Android also gives a
 * light tick; iPhones have no such browser API.
 */
function trackPresses() {
  let el: HTMLElement | null = null;
  let timer = 0;
  /** Link whose click went through: its page is on the way. */
  let followed: Element | null = null;
  const show = () => {
    window.clearTimeout(timer);
    if (el) el.dataset.pressed = 'in';
  };
  const fade = (target: HTMLElement) => {
    target.dataset.pressed = 'out';
    window.setTimeout(() => {
      if (target.dataset.pressed === 'out') delete target.dataset.pressed;
    }, PRESS_OUT);
  };
  const release = (target: HTMLElement) => {
    const from = location.href;
    const start = performance.now();
    const isLink = target instanceof HTMLAnchorElement;
    window.setTimeout(() => {
      if (target.dataset.pressed === 'in' && el !== target) target.dataset.pressed = 'held';
    }, PRESS_MIN);
    const tick = window.setInterval(() => {
      const passed = performance.now() - start;
      const leaving = isLink && location.href === from && followed === target && passed < HOLD_MAX;
      if (passed < HOLD_MIN || leaving) return;
      window.clearInterval(tick);
      // Pressed again meanwhile: the new press looks after itself.
      if (target.dataset.pressed === 'held') fade(target);
    }, 50);
  };
  const down = (e: PointerEvent) => {
    if (e.pointerType !== 'touch' || !e.isPrimary || !(e.target instanceof Element)) return;
    el = e.target.closest<HTMLElement>(PRESSABLE);
    window.clearTimeout(timer);
    if (el) timer = window.setTimeout(show, PRESS_DELAY);
  };
  const up = () => {
    if (!el) return;
    show();
    release(el);
    el = null;
  };
  const cancel = () => {
    window.clearTimeout(timer);
    if (el?.dataset.pressed) fade(el);
    el = null;
  };
  const click = (e: MouseEvent) => {
    followed = e.target instanceof Element ? e.target.closest('a[href]') : null;
    const touch = e instanceof PointerEvent && e.pointerType === 'touch';
    if (touch && e.target instanceof Element && e.target.closest(PRESSABLE)) {
      navigator.vibrate?.(8);
    }
  };
  // A page restored by the back button must not come back with a pressed link.
  const restore = () =>
    document.querySelectorAll<HTMLElement>('[data-pressed]').forEach((n) => {
      delete n.dataset.pressed;
    });
  const on: [string, EventListener][] = [
    ['pointerdown', down as EventListener],
    ['pointerup', up],
    ['pointercancel', cancel],
    ['click', click as EventListener],
    ['pageshow', restore],
  ];
  on.forEach(([type, fn]) => window.addEventListener(type, fn, true));
  return () => {
    window.clearTimeout(timer);
    on.forEach(([type, fn]) => window.removeEventListener(type, fn, true));
  };
}

/** Records how the visitor navigates (<html data-input>, for focus rings) and what a finger presses. */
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
    const stopPresses = trackPresses();
    window.addEventListener('keydown', onKey, true);
    window.addEventListener('pointerdown', onPointer, true);
    return () => {
      stopPresses();
      window.removeEventListener('keydown', onKey, true);
      window.removeEventListener('pointerdown', onPointer, true);
    };
  }, []);
  return null;
}
