'use client';

import { cx } from '@vesper-s/ui-web';
import { Eye, EyeOff, type LucideIcon } from 'lucide-react';
import { useState, type InputHTMLAttributes } from 'react';

type FieldProps = InputHTMLAttributes<HTMLInputElement> & {
  name: string;
  label: string;
  icon: LucideIcon;
  error?: string;
  hint?: string;
};

/** Labelled input with a leading icon, inline error and optional hint. */
export function FormField({
  name,
  label,
  icon: Icon,
  error,
  hint,
  type = 'text',
  ...props
}: FieldProps) {
  const [revealed, setRevealed] = useState(false);
  const isPassword = type === 'password';
  const describedBy = [error && `${name}-error`, hint && `${name}-hint`].filter(Boolean).join(' ');
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={name} className="text-sm font-medium text-charcoal-900">
        {label}
      </label>
      <div className="relative">
        <Icon
          aria-hidden
          size={19}
          strokeWidth={1.6}
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-charcoal-500"
        />
        <input
          id={name}
          name={name}
          type={isPassword && revealed ? 'text' : type}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy || undefined}
          className={cx(
            'h-12 w-full rounded-md border bg-surface pl-11 text-[0.95rem] text-charcoal-900 placeholder:text-charcoal-400',
            'transition-[border-color,box-shadow] duration-[var(--dur-fast)] ease-[var(--ease-out)] focus:border-brand-600 focus:outline-none focus:ring-4 focus:ring-brand-600/15',
            isPassword ? 'pr-12' : 'pr-4',
            error ? 'border-danger' : 'border-charcoal-300',
          )}
          {...props}
        />
        {isPassword ? (
          <button
            type="button"
            onClick={() => setRevealed((value) => !value)}
            aria-label={revealed ? 'Hide password' : 'Show password'}
            aria-pressed={revealed}
            className="absolute right-1.5 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-md text-charcoal-600 transition-colors duration-[var(--dur-fast)] hover:bg-mineral-100 hover:text-charcoal-900"
          >
            <Eye
              aria-hidden
              size={19}
              className={cx(
                'absolute transition-[opacity,scale] duration-[var(--dur-fast)]',
                revealed ? 'scale-75 opacity-0' : 'opacity-100',
              )}
            />
            <EyeOff
              aria-hidden
              size={19}
              className={cx(
                'absolute transition-[opacity,scale] duration-[var(--dur-fast)]',
                revealed ? 'opacity-100' : 'scale-75 opacity-0',
              )}
            />
          </button>
        ) : null}
      </div>
      {hint && !error ? (
        <p id={`${name}-hint`} className="text-xs text-charcoal-500">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${name}-error`} className="motion-fade-in text-sm text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}

/** Form-level status message (errors and service notices). */
export function FormStatus({
  message,
  tone = 'error',
}: {
  message: string | null;
  tone?: 'error' | 'info';
}) {
  return (
    <div role={tone === 'error' ? 'alert' : 'status'} aria-live="polite">
      {message ? (
        <p
          className={cx(
            'motion-fade-in rounded-md border px-4 py-3 text-sm',
            tone === 'error'
              ? 'border-danger/30 bg-danger-surface text-danger'
              : 'border-border bg-mineral-50 text-charcoal-700',
          )}
        >
          {message}
        </p>
      ) : null}
    </div>
  );
}
