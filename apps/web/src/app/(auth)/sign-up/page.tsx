import { TRIAL_LENGTH_DAYS } from '@vesper-s/shared-types';
import type { Metadata } from 'next';
import Link from 'next/link';
import { AuthForm } from '@/components/forms/auth-form';
import { TextField } from '@/components/forms/text-field';

export const metadata: Metadata = { title: 'Start your free trial' };

export default function SignUpPage() {
  return (
    <AuthForm
      title="Start your free trial"
      description={`Create your organisation and get ${TRIAL_LENGTH_DAYS} days of full access.`}
      submitLabel="Create account"
      socialProviders
      footer={
        <span>
          Already have an account?{' '}
          <Link href="/sign-in" className="text-brand-700 hover:underline">
            Sign in
          </Link>
        </span>
      }
    >
      <TextField label="Full name" name="fullName" autoComplete="name" required />
      <TextField
        label="Organisation name"
        name="organisationName"
        autoComplete="organization"
        required
      />
      <TextField label="Work email" name="email" type="email" autoComplete="email" required />
      <TextField
        label="Password"
        name="password"
        type="password"
        autoComplete="new-password"
        hint="At least 12 characters."
        required
      />
    </AuthForm>
  );
}
