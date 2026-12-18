import { ChevronDown } from 'lucide-react';

/** FAQ list on native <details>: keyboard-accessible, zero JS, mirrors the FAQPage JSON-LD. */
export function FaqAccordion({
  items,
  title,
  split = false,
}: {
  items: Array<{ question: string; answer: string }>;
  title?: string;
  /** Wide pages: heading on the left, questions on the right, so the row is filled edge to edge. */
  split?: boolean;
}) {
  if (items.length === 0) return null;
  return (
    <section
      aria-label={title}
      className={
        split ? 'border-t border-border pt-12 lg:grid lg:grid-cols-12 lg:gap-12' : undefined
      }
    >
      {title ? <h2 className={split ? 'mb-5 lg:col-span-4 lg:mb-0' : 'mb-5'}>{title}</h2> : null}
      <div
        className={`divide-y divide-border border-y border-border ${split ? 'lg:col-span-8' : ''}`}
      >
        {items.map((item) => (
          <details key={item.question} className="group py-1">
            <summary className="link-fill flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 py-2.5 text-base font-semibold md:text-lg [&::-webkit-details-marker]:hidden">
              {item.question}
              <ChevronDown
                className="size-5 shrink-0 text-steel transition-transform group-open:rotate-180"
                aria-hidden="true"
                strokeWidth={1.5}
              />
            </summary>
            <p className="pb-4 text-steel">{item.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
