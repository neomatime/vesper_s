/**
 * Minimal VESPER S web UI foundation (React + Tailwind CSS v4 utilities generated from
 * @vesper-s/design-tokens). Consuming apps must add this package's `src` folder as a
 * Tailwind `@source` so the class names below are generated.
 */
import type { ButtonHTMLAttributes, HTMLAttributes, ReactNode } from 'react';

export const cx = (...classes: Array<string | false | null | undefined>) =>
  classes.filter(Boolean).join(' ');

export type ButtonVariant = 'primary' | 'secondary' | 'ghost';

const buttonVariants: Record<ButtonVariant, string> = {
  primary: 'bg-accent text-on-accent hover:bg-accent-hover border border-transparent',
  secondary: 'bg-surface text-text border border-border-strong hover:bg-surface-muted',
  ghost: 'bg-transparent text-text border border-transparent hover:bg-surface-muted',
};

/** Class names for button-styled elements, e.g. framework `<Link>` components. */
export function buttonClassName(variant: ButtonVariant = 'primary', className?: string) {
  return cx(
    'inline-flex items-center justify-center gap-2 rounded-md px-4 py-2.5 text-sm font-medium',
    'transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500',
    'disabled:cursor-not-allowed disabled:opacity-50',
    buttonVariants[variant],
    className,
  );
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
}

export function Button({ variant = 'primary', className, type = 'button', ...props }: ButtonProps) {
  return <button type={type} className={buttonClassName(variant, className)} {...props} />;
}

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cx('rounded-lg border border-border bg-surface shadow-card', className)}
      {...props}
    />
  );
}

export type BadgeTone = 'neutral' | 'success' | 'warning' | 'danger';

const badgeTones: Record<BadgeTone, string> = {
  neutral: 'bg-info-surface text-info',
  success: 'bg-success-surface text-success',
  warning: 'bg-warning-surface text-warning',
  danger: 'bg-danger-surface text-danger',
};

export function Badge({
  tone = 'neutral',
  className,
  ...props
}: HTMLAttributes<HTMLSpanElement> & { tone?: BadgeTone }) {
  return (
    <span
      className={cx(
        'inline-flex items-center rounded-sm px-2 py-0.5 text-xs font-medium',
        badgeTones[tone],
        className,
      )}
      {...props}
    />
  );
}

/** "VESPER [S]" wordmark rendered in type, matching the approved brand lock-up. */
export function Wordmark({ className, tagline }: { className?: string; tagline?: ReactNode }) {
  return (
    <span className={cx('inline-flex items-center gap-3', className)}>
      <span className="text-lg font-medium tracking-[0.35em] text-text">VESPER</span>
      <span className="inline-flex h-7 w-7 items-center justify-center rounded-sm bg-accent text-sm font-semibold text-on-accent">
        S
      </span>
      {tagline ? (
        <span className="hidden border-l border-border-strong pl-3 text-sm text-text-muted sm:inline">
          {tagline}
        </span>
      ) : null}
    </span>
  );
}

export function Eyebrow({ className, ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      className={cx('text-xs font-medium uppercase tracking-[0.2em] text-brand-700', className)}
      {...props}
    />
  );
}
