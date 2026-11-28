'use client';

import { signInSchema } from '@vesper-s/validation';
import { Lock, Mail } from 'lucide-react';
import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { routes } from '@/config/site';
import { signIn } from '@/lib/auth-client';
import { buttonClasses } from '../marketing/ButtonLink';
import { Spinner } from '../motion/Spinner';
import { FormField, FormStatus } from './FormField';
import { Divider, SocialAuthButtons } from './SocialAuthButtons';

type Errors = Partial<Record<'email' | 'password', string>>;

export function SignInForm() {
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus(null);
    const data = Object.fromEntries(new FormData(event.currentTarget));
    const parsed = signInSchema.safeParse(data);
    if (!parsed.success) {
      const next: Errors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof Errors;
        next[key] ??= issue.message;
      }
      setErrors(next);
      return;
    }
    setErrors({});
    setPending(true);
    const result = await signIn(parsed.data);
    setPending(false);
    if (result.ok) window.location.assign(result.redirectTo);
    else setStatus(result.message);
  }

  return (
    <div className="flex flex-col gap-6">
      <form noValidate onSubmit={onSubmit} className="flex flex-col gap-5" aria-busy={pending}>
        <FormField
          name="email"
          type="email"
          label="Email address"
          icon={Mail}
          placeholder="Enter your email address"
          autoComplete="email"
          required
          error={errors.email}
        />
        <FormField
          name="password"
          type="password"
          label="Password"
          icon={Lock}
          placeholder="Enter your password"
          autoComplete="current-password"
          required
          error={errors.password}
        />
        <FormStatus message={status} />
        <button
          type="submit"
          disabled={pending}
          className={buttonClasses('primary', 'lg', 'w-full disabled:opacity-70')}
        >
          {pending ? (
            <>
              <Spinner /> Signing in…
            </>
          ) : (
            'Sign in'
          )}
        </button>
      </form>
      <Divider label="Or continue with" />
      <SocialAuthButtons mode="sign-in" />
      <p className="text-center text-[0.95rem] text-charcoal-700">
        Need an account?{' '}
        <Link href={routes.signUp} className="font-medium text-brand-700 hover:underline">
          Create account
        </Link>
      </p>
    </div>
  );
}
