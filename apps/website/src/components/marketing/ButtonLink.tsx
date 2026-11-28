import { cx } from '@vesper-s/ui-web';
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'light' | 'onDark' | 'outlineOnDark';
type Size = 'sm' | 'md' | 'lg';

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-brand-700 text-mineral-0 hover:bg-brand-800 border-transparent shadow-subtle',
  secondary: 'bg-surface text-charcoal-900 border-charcoal-800/70 hover:bg-mineral-50',
  light: 'bg-surface text-charcoal-900 border-border hover:border-charcoal-300 shadow-subtle',
  onDark: 'bg-surface text-charcoal-900 border-transparent hover:bg-mineral-100',
  outlineOnDark: 'bg-transparent text-mineral-0 border-mineral-0/70 hover:bg-mineral-0/10',
};

const sizes: Record<Size, string> = {
  sm: 'h-10 px-4 text-sm',
  md: 'h-12 px-5 text-[0.95rem]',
  lg: 'h-14 px-6 text-base',
};

export function buttonClasses(
  variant: ButtonVariant = 'primary',
  size: Size = 'md',
  className?: string,
) {
  return cx(
    'inline-flex items-center justify-center gap-2.5 rounded-[5px] border font-medium whitespace-nowrap',
    'transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500',
    variants[variant],
    sizes[size],
    className,
  );
}

/** Link styled as a button. Uses next/link for internal routes, a plain anchor otherwise. */
export function ButtonLink({
  href,
  variant = 'primary',
  size = 'md',
  icon,
  className,
  children,
}: {
  href: string;
  variant?: ButtonVariant;
  size?: Size;
  /** `arrow` appends a right arrow; pass any node for a custom trailing icon. */
  icon?: 'arrow' | ReactNode;
  className?: string;
  children: ReactNode;
}) {
  const trailing =
    icon === 'arrow' ? <ArrowRight aria-hidden size={18} strokeWidth={1.75} /> : (icon ?? null);
  const classes = buttonClasses(variant, size, className);
  const external = /^(https?:|mailto:)/.test(href);
  return external ? (
    <a href={href} className={classes}>
      {children}
      {trailing}
    </a>
  ) : (
    <Link href={href} className={classes}>
      {children}
      {trailing}
    </Link>
  );
}
