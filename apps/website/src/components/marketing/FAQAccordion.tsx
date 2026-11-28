import { ChevronDown } from 'lucide-react';
import type { ReactNode } from 'react';

/** Accessible accordion built on native <details>/<summary> — no client JavaScript. */
export function FAQAccordion({ items }: { items: Array<{ question: string; answer: ReactNode }> }) {
  return (
    <div data-reveal-stagger className="flex flex-col gap-3">
      {items.map((item) => (
        <details
          key={item.question}
          className="group rounded-md border border-border bg-surface shadow-subtle open:shadow-card"
        >
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-md px-5 py-3.5 text-[0.95rem] font-medium text-charcoal-900 hover:bg-mineral-50">
            {item.question}
            <ChevronDown
              aria-hidden
              size={20}
              className="shrink-0 text-charcoal-700 transition-transform group-open:rotate-180"
            />
          </summary>
          <div className="px-5 pb-5 text-[0.95rem] leading-relaxed text-charcoal-600">
            {item.answer}
          </div>
        </details>
      ))}
    </div>
  );
}
