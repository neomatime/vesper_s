import { cx } from '@vesper-s/ui-web';
import Link from 'next/link';

/** "VESPER [S]" lock-up. `tone="light"` for use over dark imagery. */
export function Logo({
  showTagline = true,
  tone = 'dark',
  size = 'md',
  href = '/',
  className,
}: {
  showTagline?: boolean;
  tone?: 'dark' | 'light';
  size?: 'md' | 'lg';
  href?: string | null;
  className?: string;
}) {
  const content = (
    <span className={cx('inline-flex items-center gap-3', className)}>
      <span
        className={cx(
          'font-semibold tracking-[0.42em]',
          size === 'lg' ? 'text-2xl sm:text-3xl' : 'text-lg sm:text-xl',
          tone === 'light' ? 'text-mineral-0' : 'text-charcoal-900',
        )}
      >
        VESPER
      </span>
      <span
        aria-hidden
        className={cx(
          'inline-flex items-center justify-center rounded-[5px] font-medium text-mineral-0',
          tone === 'light' ? 'bg-brand-600' : 'bg-brand-700',
          size === 'lg' ? 'h-11 w-11 text-2xl' : 'h-8 w-8 text-lg',
        )}
      >
        S
      </span>
      <span className="sr-only">S</span>
      {showTagline ? (
        <span
          className={cx(
            'hidden border-l pl-3 text-sm lg:inline',
            tone === 'light'
              ? 'border-mineral-0/50 text-mineral-0/90'
              : 'border-charcoal-400 text-charcoal-700',
          )}
        >
          Mining Service Providers
        </span>
      ) : null}
    </span>
  );
  if (href === null) return content;
  return (
    <Link href={href} aria-label="VESPER S — home" className="rounded-sm">
      {content}
    </Link>
  );
}
