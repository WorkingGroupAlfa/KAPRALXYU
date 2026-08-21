import type { ReactNode } from 'react';

/**
 * Category intro: open on ≥ md, collapsed on phones so the product grid is reachable without
 * scrolling past the copy. Server-rendered `open` (content is always in the DOM for crawlers); a
 * tiny pre-paint inline script flips it on narrow viewports, so there is no flash and no
 * client-side JS bundle for this. `suppressHydrationWarning` covers the deliberate attribute change.
 */
export function CollapsibleIntro({ summary, children }: { summary: string; children: ReactNode }) {
  const id = 'category-intro';
  const script = `(function(){var d=document.getElementById(${JSON.stringify(id)});if(d&&!window.matchMedia('(min-width: 768px)').matches){d.removeAttribute('open');}})();`;
  return (
    <>
      <details
        id={id}
        className="mt-4 text-steel [&_p]:mt-2 [&_p:first-child]:mt-0"
        open
        suppressHydrationWarning
      >
        <summary className="inline-flex min-h-6 cursor-pointer items-center text-sm font-semibold text-ink">
          {summary}
        </summary>
        {children}
      </details>
      <script dangerouslySetInnerHTML={{ __html: script }} />
    </>
  );
}
