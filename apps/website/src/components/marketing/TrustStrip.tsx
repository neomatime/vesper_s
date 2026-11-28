import { cx } from '@vesper-s/ui-web';
import type { LucideIcon } from 'lucide-react';

/** Row of small icon + label assurances separated by hairlines. */
export function TrustStrip({
  items,
  className,
}: {
  items: Array<{ icon: LucideIcon; label: string }>;
  className?: string;
}) {
  return (
    <ul
      data-reveal-stagger
      className={cx(
        'grid gap-y-5 sm:grid-cols-2 lg:flex lg:items-center lg:justify-between lg:divide-x lg:divide-border',
        className,
      )}
    >
      {items.map(({ icon: Icon, label }) => (
        <li
          key={label}
          className="flex items-center gap-3 lg:flex-1 lg:justify-center lg:px-6 first:lg:pl-0 first:lg:justify-start last:lg:pr-0"
        >
          <Icon aria-hidden className="shrink-0 text-brand-700" size={26} strokeWidth={1.5} />
          <span className="text-[0.95rem] text-charcoal-800 xl:whitespace-nowrap">{label}</span>
        </li>
      ))}
    </ul>
  );
}

/** Compact check-marked list, e.g. under hero CTAs. */
export function CheckList({
  items,
  className,
  tone = 'dark',
}: {
  items: string[];
  className?: string;
  tone?: 'dark' | 'light';
}) {
  return (
    <ul className={cx('flex flex-wrap gap-x-6 gap-y-2 text-sm', className)}>
      {items.map((item) => (
        <li
          key={item}
          className={cx(
            'flex items-center gap-2',
            tone === 'light' ? 'text-mineral-0' : 'text-charcoal-800',
          )}
        >
          <svg aria-hidden viewBox="0 0 20 20" className="h-4 w-4 text-brand-700" fill="none">
            <path
              d="m4 10.5 4 4 8-9"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          {item}
        </li>
      ))}
    </ul>
  );
}
