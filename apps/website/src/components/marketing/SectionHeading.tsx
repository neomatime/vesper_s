import { cx } from '@vesper-s/ui-web';
import type { ReactNode } from 'react';

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
  id,
  as: Heading = 'h2',
  className,
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  align?: 'left' | 'center';
  id?: string;
  as?: 'h2' | 'h3';
  className?: string;
}) {
  return (
    <div className={cx(align === 'center' && 'mx-auto text-center', 'max-w-3xl', className)}>
      {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
      <Heading
        id={id}
        className={cx(
          'text-3xl leading-tight text-charcoal-900 sm:text-[2.1rem]',
          eyebrow && 'mt-3',
        )}
      >
        {title}
      </Heading>
      {description ? (
        <div className="mt-4 text-lg leading-relaxed text-charcoal-600">{description}</div>
      ) : null}
    </div>
  );
}
