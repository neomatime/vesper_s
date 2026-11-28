import { cx } from '@vesper-s/ui-web';
import { ArrowRight, type LucideIcon } from 'lucide-react';
import Link from 'next/link';

/** Icon + title + description. `variant="card"` adds the bordered card treatment. */
export function FeatureCard({
  icon: Icon,
  title,
  description,
  href,
  variant = 'plain',
  size = 'md',
  className,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  href?: string;
  variant?: 'plain' | 'card' | 'inline';
  /** `sm` tightens padding and type for dense rows such as the six product modules. */
  size?: 'sm' | 'md';
  className?: string;
}) {
  const inline = variant === 'inline';
  const small = size === 'sm';
  return (
    <div
      className={cx(
        'relative flex',
        inline ? 'items-start gap-4' : cx('flex-col', small ? 'gap-3' : 'gap-4'),
        variant === 'card' &&
          cx(
            'rounded-lg border border-border bg-surface shadow-card transition-shadow hover:shadow-floating',
            small ? 'p-5' : 'p-6',
          ),
        className,
      )}
    >
      <span
        className={cx(
          'inline-flex shrink-0 items-center justify-center text-brand-700',
          inline && 'h-14 w-14 rounded-lg bg-accent-surface',
        )}
      >
        <Icon aria-hidden size={inline ? 26 : 30} strokeWidth={1.5} />
      </span>
      <div>
        <h3
          className={cx(
            'font-medium text-charcoal-900',
            small ? 'text-base leading-snug' : 'text-lg',
          )}
        >
          {href ? (
            <Link href={href} className="after:absolute after:inset-0">
              {title}
            </Link>
          ) : (
            title
          )}
        </h3>
        <p
          className={cx(
            'mt-1.5 leading-relaxed text-charcoal-600',
            small ? 'text-sm' : 'text-[0.95rem]',
          )}
        >
          {description}
        </p>
        {href ? (
          <ArrowRight aria-hidden className="mt-4 text-brand-700" size={20} strokeWidth={1.75} />
        ) : null}
      </div>
    </div>
  );
}
