import { cx } from '@vesper-s/ui-web';
import type { ElementType, ReactNode } from 'react';

/** Horizontal page width and gutters shared by every marketing section. */
export function PageContainer({
  as: Tag = 'div',
  className,
  children,
  ...rest
}: {
  as?: ElementType;
  className?: string;
  children: ReactNode;
  id?: string;
  'aria-labelledby'?: string;
  'aria-label'?: string;
  'data-reveal'?: boolean | string;
  'data-reveal-stagger'?: boolean;
}) {
  return (
    <Tag
      className={cx('mx-auto w-full max-w-[1520px] px-5 sm:px-8 lg:px-[4.6vw]', className)}
      {...rest}
    >
      {children}
    </Tag>
  );
}
