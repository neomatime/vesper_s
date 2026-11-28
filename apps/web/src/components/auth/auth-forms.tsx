'use client';

import { TRIAL_LENGTH_DAYS } from '@vesper-s/shared-types';
import { signInSchema, signUpSchema, z } from '@vesper-s/validation';
import { Building2, FlaskConical, Lock, Mail, UserRound } from 'lucide-react';
import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { registerOrganisation, requestPasswordReset, signIn } from '@/lib/auth-client';
import { env } from '@/lib/env';
import { Divider, FormField, FormStatus, SocialAuthButtons, Spinner, authButtonClass } from './auth-fields';

function collectErrors<K extends string>(issues: ReadonlyArray<{ path: PropertyKey[]; message: string }>) {
  const next: Partial<Record<K, string>> = {};
  for (const issue of issues) {
    const key = issue.path[0] as K;
    next[key] ??= issue.message;
  }
  return next;
}

/** Link into the demonstration workspace while real sign-in is not connected. */
function DemoWorkspaceLink() {
  return (
    <Link href="/overview" className="flex items-center justify-center gap-2 rounded-md border border-dashed border-amber-300 bg-amber-50/60 px-4 py-3 text-sm text-amber-900 transition-colors duration-150 hover:bg-amber-50">
      <FlaskConical aria-hidden size={15} />
      Explore the demonstration workspace (fictional sample data, no sign-in)
    </Link>
  );
}

/* ==================================================================== sign in */

type SignInErrors = Partial<Record<'email' | 'password', string>>;

export function SignInForm() {
  const [errors, setErrors] = useState<SignInErrors>({});
  const [status, setStatus] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus(null);
    const parsed = signInSchema.safeParse(Object.fromEntries(new FormData(event.currentTarget)));
    if (!parsed.success) {
      setErrors(collectErrors<'email' | 'password'>(parsed.error.issues));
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
        <FormField name="email" type="email" label="Email address" icon={Mail} placeholder="Enter your email address" autoComplete="email" required error={errors.email} />
        <div className="flex flex-col gap-2">
          <FormField name="password" type="password" label="Password" icon={Lock} placeholder="Enter your password" autoComplete="current-password" required error={errors.password} />
          <Link href="/forgot-password" className="self-end text-sm font-medium text-brand-700 hover:underline">
            Forgot your password?
          </Link>
        </div>
        <FormStatus message={status} />
        <button type="submit" disabled={pending} className={authButtonClass('primary', 'w-full disabled:opacity-70')}>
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
        <Link href="/sign-up" className="font-medium text-brand-700 hover:underline">
          Create account
        </Link>
      </p>
      <DemoWorkspaceLink />
    </div>
  );
}

/* ==================================================================== create account */

/** Organisation sign-up: the shared schema plus explicit consent to the legal terms. */
const signUpFormSchema = signUpSchema.extend({
  organisationName: z.string().trim().min(2, 'Enter your business name.').max(160),
  acceptTerms: z.literal('on', { message: 'Please accept the Terms of Service and Privacy Policy.' }),
});

type SignUpField = 'fullName' | 'organisationName' | 'email' | 'password' | 'acceptTerms';

/**
 * Creates an organisation and its administrator. The organisation-level free trial starts
 * server-side; inviting technicians later does not restart it. No payment details are
 * collected here.
 */
export function SignUpForm() {
  const [errors, setErrors] = useState<Partial<Record<SignUpField, string>>>({});
  const [status, setStatus] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus(null);
    const parsed = signUpFormSchema.safeParse(Object.fromEntries(new FormData(event.currentTarget)));
    if (!parsed.success) {
      setErrors(collectErrors<SignUpField>(parsed.error.issues));
      return;
    }
    setErrors({});
    setPending(true);
    const { fullName, organisationName, email, password } = parsed.data;
    const result = await registerOrganisation({ fullName, organisationName, email, password, acceptTerms: true });
    setPending(false);
    if (result.ok) window.location.assign(result.redirectTo);
    else setStatus(result.message);
  }

  return (
    <div className="flex flex-col gap-6">
      <SocialAuthButtons mode="sign-up" />
      <Divider label="Or create an account with your email" />
      <form noValidate onSubmit={onSubmit} className="flex flex-col gap-5" aria-busy={pending}>
        <FormField name="fullName" label="Full name" icon={UserRound} placeholder="Enter your full name" autoComplete="name" required error={errors.fullName} />
        <FormField name="organisationName" label="Business name" icon={Building2} placeholder="Enter your business name" autoComplete="organization" required error={errors.organisationName} />
        <FormField name="email" type="email" label="Email address" icon={Mail} placeholder="Enter your email address" autoComplete="email" required error={errors.email} />
        <FormField name="password" type="password" label="Password" icon={Lock} placeholder="Create a password (minimum 12 characters)" autoComplete="new-password" required error={errors.password} />
        <div className="flex flex-col gap-1.5">
          <label className="flex items-start gap-3 text-[0.95rem] text-charcoal-800">
            <input
              type="checkbox"
              name="acceptTerms"
              aria-invalid={errors.acceptTerms ? true : undefined}
              aria-describedby={errors.acceptTerms ? 'acceptTerms-error' : undefined}
              className="mt-0.5 h-5 w-5 shrink-0 rounded-[4px] border-charcoal-400 accent-brand-700"
            />
            <span>
              I agree to the{' '}
              <a href={`${env.websiteUrl}/legal/terms`} className="font-medium text-brand-700 hover:underline">
                Terms of Service
              </a>{' '}
              and{' '}
              <a href={`${env.websiteUrl}/legal/privacy`} className="font-medium text-brand-700 hover:underline">
                Privacy Policy
              </a>
              .
            </span>
          </label>
          {errors.acceptTerms ? (
            <p id="acceptTerms-error" className="vs-fade text-sm text-danger">
              {errors.acceptTerms}
            </p>
          ) : null}
        </div>
        <FormStatus message={status} />
        <button type="submit" disabled={pending} className={authButtonClass('primary', 'w-full disabled:opacity-70')}>
          {pending ? (
            <>
              <Spinner /> Creating account…
            </>
          ) : (
            'Create account'
          )}
        </button>
        <p className="text-center text-xs text-charcoal-500">Your {TRIAL_LENGTH_DAYS}-day free trial is for your whole organisation. No payment details needed.</p>
      </form>
      <p className="text-center text-[0.95rem] text-charcoal-700">
        Already have an account?{' '}
        <Link href="/sign-in" className="font-medium text-brand-700 hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}

/* ==================================================================== forgot password */

const forgotSchema = z.object({ email: z.string().trim().email('Enter a valid email address.') });

export function ForgotPasswordForm() {
  const [error, setError] = useState<string | undefined>();
  const [status, setStatus] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus(null);
    const parsed = forgotSchema.safeParse(Object.fromEntries(new FormData(event.currentTarget)));
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message);
      return;
    }
    setError(undefined);
    setPending(true);
    const result = await requestPasswordReset(parsed.data);
    setPending(false);
    if (result.ok) setStatus('If an account exists for that email, a reset link is on its way.');
    else setStatus(result.message);
  }

  return (
    <div className="flex flex-col gap-6">
      <p className="text-center text-[0.95rem] text-charcoal-700">Enter your work email and we’ll send you a link to reset your password.</p>
      <form noValidate onSubmit={onSubmit} className="flex flex-col gap-5" aria-busy={pending}>
        <FormField name="email" type="email" label="Email address" icon={Mail} placeholder="Enter your email address" autoComplete="email" required error={error} />
        <FormStatus message={status} />
        <button type="submit" disabled={pending} className={authButtonClass('primary', 'w-full disabled:opacity-70')}>
          {pending ? (
            <>
              <Spinner /> Sending…
            </>
          ) : (
            'Send reset link'
          )}
        </button>
      </form>
      <p className="text-center text-[0.95rem] text-charcoal-700">
        Remembered it?{' '}
        <Link href="/sign-in" className="font-medium text-brand-700 hover:underline">
          Back to sign in
        </Link>
      </p>
    </div>
  );
}
