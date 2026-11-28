'use client';

import { cx } from '@vesper-s/ui-web';
import { Eye, EyeOff, type LucideIcon } from 'lucide-react';
import { useState, type InputHTMLAttributes, type ReactNode } from 'react';
import { oauthStart, type AuthProvider } from '@/lib/auth-client';

/** Button styles carried over from the marketing site so the auth pages look identical. */
export function authButtonClass(variant: 'primary' | 'secondary' = 'primary', className?: string) {
  return cx(
    'inline-flex h-14 items-center justify-center gap-2.5 whitespace-nowrap rounded-[5px] border px-6 text-base font-medium',
    'transition-[background-color,border-color,color,box-shadow,translate,scale] duration-150 ease-[var(--ease-out)]',
    'hover:-translate-y-px active:translate-y-0 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-60',
    variant === 'primary'
      ? 'border-transparent bg-brand-800 text-white shadow-subtle hover:bg-brand-900 hover:shadow-card'
      : 'border-charcoal-400 bg-surface text-charcoal-900 hover:bg-mineral-50',
    className,
  );
}

export function Spinner({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" fill="none" className={cx('h-4 w-4 shrink-0 animate-spin motion-reduce:animate-[spin_1.6s_linear_infinite]', className)}>
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2.5" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

type FieldProps = InputHTMLAttributes<HTMLInputElement> & {
  name: string;
  label: string;
  icon: LucideIcon;
  error?: string;
  hint?: string;
};

/** Labelled input with a leading icon, inline error, optional hint and password reveal. */
export function FormField({ name, label, icon: Icon, error, hint, type = 'text', ...props }: FieldProps) {
  const [revealed, setRevealed] = useState(false);
  const isPassword = type === 'password';
  const describedBy = [error && `${name}-error`, hint && `${name}-hint`].filter(Boolean).join(' ');
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={name} className="text-sm font-medium text-charcoal-900">
        {label}
      </label>
      <div className="relative">
        <Icon aria-hidden size={19} strokeWidth={1.6} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-charcoal-500" />
        <input
          id={name}
          name={name}
          type={isPassword && revealed ? 'text' : type}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy || undefined}
          className={cx(
            'h-12 w-full rounded-md border bg-surface pl-11 text-[0.95rem] text-charcoal-900 placeholder:text-charcoal-400',
            'transition-[border-color,box-shadow] duration-150 focus:border-brand-600 focus:outline-none focus:ring-4 focus:ring-brand-600/15',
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
            className="absolute right-1.5 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-md text-charcoal-600 transition-colors duration-150 hover:bg-mineral-100 hover:text-charcoal-900"
          >
            {revealed ? <EyeOff aria-hidden size={19} /> : <Eye aria-hidden size={19} />}
          </button>
        ) : null}
      </div>
      {hint && !error ? (
        <p id={`${name}-hint`} className="text-xs text-charcoal-500">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${name}-error`} className="vs-fade text-sm text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}

/** Form-level status message (errors and service notices). */
export function FormStatus({ message, tone = 'error' }: { message: string | null; tone?: 'error' | 'info' }) {
  return (
    <div role={tone === 'error' ? 'alert' : 'status'} aria-live="polite">
      {message ? (
        <p className={cx('vs-fade rounded-md border px-4 py-3 text-sm', tone === 'error' ? 'border-danger/30 bg-danger-surface text-danger' : 'border-border bg-mineral-50 text-charcoal-700')}>
          {message}
        </p>
      ) : null}
    </div>
  );
}

function GoogleMark() {
  return (
    <svg aria-hidden viewBox="0 0 48 48" className="h-5 w-5">
      <path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z" />
      <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2A11.9 11.9 0 0 1 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3a12 12 0 0 1-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z" />
    </svg>
  );
}

function AppleMark() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">
      <path d="M16.37 1.43c0 1.14-.49 2.27-1.18 3.08-.74.9-1.99 1.57-2.99 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.57-2.27 1.21-2.98.8-.94 2.14-1.64 3.25-1.68.03.13.05.28.05.43zm4.56 15.71c-.03.07-.46 1.58-1.52 3.12-.94 1.34-1.94 2.71-3.43 2.71-1.52 0-1.9-.88-3.63-.88-1.7 0-2.3.91-3.67.91-1.38 0-2.33-1.26-3.43-2.8-1.29-1.82-2.32-4.63-2.32-7.28 0-4.28 2.8-6.55 5.55-6.55 1.45 0 2.68.95 3.6.95.87 0 2.22-1.01 3.9-1.01.61 0 2.89.06 4.38 2.19-.13.09-2.38 1.37-2.38 4.19 0 3.26 2.85 4.42 2.95 4.45z" />
    </svg>
  );
}

/**
 * Google / Apple buttons. They start the provider's official OAuth flow through the
 * VESPER S API once configured; until then they explain that the option isn't live yet.
 */
export function SocialAuthButtons({ mode }: { mode: 'sign-in' | 'sign-up' }) {
  const [message, setMessage] = useState<string | null>(null);
  const [redirecting, setRedirecting] = useState<AuthProvider | null>(null);
  const verb = mode === 'sign-in' ? 'Continue' : 'Sign up';
  const start = (provider: AuthProvider) => {
    const result = oauthStart(provider);
    if (result.ok) {
      setRedirecting(provider);
      window.location.assign(result.redirectTo);
    } else setMessage(result.message);
  };
  const providers: Array<{ id: AuthProvider; label: string; mark: ReactNode }> = [
    { id: 'google', label: `${verb} with Google`, mark: <GoogleMark /> },
    { id: 'apple', label: `${verb} with Apple`, mark: <AppleMark /> },
  ];
  return (
    <div className="flex flex-col gap-3">
      {providers.map((provider) => (
        <button
          key={provider.id}
          type="button"
          onClick={() => start(provider.id)}
          disabled={redirecting !== null}
          aria-busy={redirecting === provider.id}
          className={authButtonClass('secondary', 'w-full text-[0.95rem]')}
        >
          {redirecting === provider.id ? <Spinner /> : provider.mark}
          {provider.label}
        </button>
      ))}
      <FormStatus message={message} tone="info" />
    </div>
  );
}

export function Divider({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-4 text-sm text-charcoal-600">
      <span className="h-px flex-1 bg-border" />
      {label}
      <span className="h-px flex-1 bg-border" />
    </div>
  );
}
