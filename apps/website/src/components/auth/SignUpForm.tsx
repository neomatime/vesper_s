'use client';

import { signUpSchema, z } from '@vesper-s/validation';
import { Building2, Lock, Mail, UserRound } from 'lucide-react';
import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { pricingConfig } from '@/config/pricing';
import { routes } from '@/config/site';
import { registerOrganisation } from '@/lib/auth-client';
import { buttonClasses } from '../marketing/ButtonLink';
import { Spinner } from '../motion/Spinner';
import { FormField, FormStatus } from './FormField';
import { Divider, SocialAuthButtons } from './SocialAuthButtons';

/** Organisation sign-up: the shared schema plus explicit consent to the legal terms. */
const formSchema = signUpSchema.extend({
  organisationName: z.string().trim().min(2, 'Enter your business name.').max(160),
  acceptTerms: z.literal('on', {
    message: 'Please accept the Terms of Service and Privacy Policy.',
  }),
});

type Field = 'fullName' | 'organisationName' | 'email' | 'password' | 'acceptTerms';
type Errors = Partial<Record<Field, string>>;

/**
 * Creates an organisation and its administrator. The organisation-level free trial starts
 * server-side; inviting technicians later does not restart it. No payment details are
 * collected here.
 */
export function SignUpForm() {
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus(null);
    const parsed = formSchema.safeParse(Object.fromEntries(new FormData(event.currentTarget)));
    if (!parsed.success) {
      const next: Errors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as Field;
        next[key] ??= issue.message;
      }
      setErrors(next);
      return;
    }
    setErrors({});
    setPending(true);
    const { fullName, organisationName, email, password } = parsed.data;
    const result = await registerOrganisation({
      fullName,
      organisationName,
      email,
      password,
      acceptTerms: true,
    });
    setPending(false);
    if (result.ok) window.location.assign(result.redirectTo);
    else setStatus(result.message);
  }

  return (
    <div className="flex flex-col gap-6">
      <SocialAuthButtons mode="sign-up" />
      <Divider label="Or create an account with your email" />
      <form noValidate onSubmit={onSubmit} className="flex flex-col gap-5" aria-busy={pending}>
        <FormField
          name="fullName"
          label="Full name"
          icon={UserRound}
          placeholder="Enter your full name"
          autoComplete="name"
          required
          error={errors.fullName}
        />
        <FormField
          name="organisationName"
          label="Business name"
          icon={Building2}
          placeholder="Enter your business name"
          autoComplete="organization"
          required
          error={errors.organisationName}
        />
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
          placeholder="Create a password (minimum 12 characters)"
          autoComplete="new-password"
          required
          error={errors.password}
        />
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
              <Link href={routes.terms} className="font-medium text-brand-700 hover:underline">
                Terms of Service
              </Link>{' '}
              and{' '}
              <Link href={routes.privacy} className="font-medium text-brand-700 hover:underline">
                Privacy Policy
              </Link>
              .
            </span>
          </label>
          {errors.acceptTerms ? (
            <p id="acceptTerms-error" className="motion-fade-in text-sm text-danger">
              {errors.acceptTerms}
            </p>
          ) : null}
        </div>
        <FormStatus message={status} />
        <button
          type="submit"
          disabled={pending}
          className={buttonClasses('primary', 'lg', 'w-full disabled:opacity-70')}
        >
          {pending ? (
            <>
              <Spinner /> Creating account…
            </>
          ) : (
            'Create account'
          )}
        </button>
        <p className="text-center text-xs text-charcoal-500">
          Your {pricingConfig.trialDays}-day free trial is for your whole organisation. No payment
          details needed.
        </p>
      </form>
      <p className="text-center text-[0.95rem] text-charcoal-700">
        Already have an account?{' '}
        <Link href={routes.signIn} className="font-medium text-brand-700 hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
