'use client';

import * as React from 'react';
import { usePathname, useRouter } from 'next/navigation';

/**
 * Global keyboard shortcuts: "/" focuses search, "g p|o|s|l|c|d" navigates, "n" creates the
 * entity of the current section. Ignored while typing in inputs.
 */
export function Shortcuts() {
  const router = useRouter();
  const pathname = usePathname();
  React.useEffect(() => {
    let pendingG = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const goto: Record<string, string> = {
      p: '/admin/produkty',
      o: '/admin/objednavky',
      s: '/admin/sklad',
      l: '/admin/leady',
      c: '/admin/obsah',
      d: '/admin',
    };
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);
      if (typing || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === '/') {
        e.preventDefault();
        document.querySelector<HTMLInputElement>('[data-admin-search]')?.focus();
        return;
      }
      if (pendingG) {
        pendingG = false;
        clearTimeout(timer);
        const to = goto[e.key];
        if (to) {
          e.preventDefault();
          router.push(to);
        }
        return;
      }
      if (e.key === 'g') {
        pendingG = true;
        timer = setTimeout(() => {
          pendingG = false;
        }, 800);
        return;
      }
      if (e.key === 'n') {
        if (pathname.startsWith('/admin/produkty')) router.push('/admin/produkty/novy');
        else if (pathname.startsWith('/admin/obsah')) router.push('/admin/obsah/novy');
        else if (pathname.startsWith('/admin/uzivatelia')) router.push('/admin/uzivatelia/novy');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      clearTimeout(timer);
    };
  }, [router, pathname]);
  return null;
}
