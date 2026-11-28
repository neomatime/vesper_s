'use client';

import { useState } from 'react';
import { oauthStart, type AuthProvider } from '@/lib/auth-client';
import { buttonClasses } from '../marketing/ButtonLink';
import { Spinner } from '../motion/Spinner';
import { FormStatus } from './FormField';

function GoogleMark() {
  return (
    <svg aria-hidden viewBox="0 0 48 48" className="h-5 w-5">
      <path
        fill="#FFC107"
        d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z"
      />
      <path
        fill="#FF3D00"
        d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"
      />
      <path
        fill="#4CAF50"
        d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2A11.9 11.9 0 0 1 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"
      />
      <path
        fill="#1976D2"
        d="M43.6 20.1H42V20H24v8h11.3a12 12 0 0 1-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z"
      />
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

  const providers: Array<{ id: AuthProvider; label: string; mark: React.ReactNode }> = [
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
          className={buttonClasses('secondary', 'lg', 'w-full border-charcoal-400 text-[0.95rem]')}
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
