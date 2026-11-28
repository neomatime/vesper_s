import { cx } from '@vesper-s/ui-web';
import type { ReactNode } from 'react';

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
  id,
  as: Heading = 'h2',
  size = 'md',
  className,
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  align?: 'left' | 'center';
  id?: string;
  as?: 'h2' | 'h3';
  /** `sm` for headings inside dense split sections. */
  size?: 'sm' | 'md';
  className?: string;
}) {
  return (
    <div
      data-reveal
      className={cx(align === 'center' && 'mx-auto text-center', 'max-w-4xl', className)}
    >
      {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
      <Heading
        id={id}
        className={cx(
          'leading-tight text-charcoal-900',
          size === 'sm' ? 'text-[1.65rem]' : 'text-3xl sm:text-[2.1rem]',
          eyebrow && 'mt-3',
        )}
      >
        {title}
      </Heading>
      {description ? (
        <div
          className={cx(
            'leading-relaxed text-charcoal-600',
            size === 'sm' ? 'mt-3 text-base' : 'mt-4 text-lg',
          )}
        >
          {description}
        </div>
      ) : null}
    </div>
  );
}
