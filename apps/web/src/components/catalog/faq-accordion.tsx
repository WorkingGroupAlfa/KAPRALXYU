import { ChevronDown } from 'lucide-react';

/** FAQ list on native <details>: keyboard-accessible, zero JS, mirrors the FAQPage JSON-LD. */
export function FaqAccordion({
  items,
  title,
}: {
  items: Array<{ question: string; answer: string }>;
  title?: string;
}) {
  if (items.length === 0) return null;
  return (
    <section aria-label={title}>
      {title ? <h2 className="mb-6">{title}</h2> : null}
      <div className="divide-y divide-border border-y border-border">
        {items.map((item) => (
          <details key={item.question} className="group py-1">
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 py-3 text-lg font-semibold [&::-webkit-details-marker]:hidden">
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
