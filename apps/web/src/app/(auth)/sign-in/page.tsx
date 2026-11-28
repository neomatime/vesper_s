import type { Metadata } from 'next';
import Link from 'next/link';
import { AuthForm } from '@/components/forms/auth-form';
import { TextField } from '@/components/forms/text-field';
import { env } from '@/lib/env';

export const metadata: Metadata = { title: 'Sign in' };

export default function SignInPage() {
  return (
    <AuthForm
      title="Welcome back"
      description="Sign in to your VESPER S organisation."
      submitLabel="Sign in"
      socialProviders
      footer={
        <div className="flex flex-col gap-2">
          <Link href="/forgot-password" className="text-brand-700 hover:underline">
            Forgot your password?
          </Link>
          <span>
            New to VESPER S?{' '}
            <Link href="/sign-up" className="text-brand-700 hover:underline">
              Start a free trial
            </Link>
          </span>
          {env.isDevelopment ? (
            <Link href="/overview" className="text-text-subtle hover:underline">
              Development: open the dashboard shell
            </Link>
          ) : null}
        </div>
      }
    >
      <TextField label="Work email" name="email" type="email" autoComplete="email" required />
      <TextField
        label="Password"
        name="password"
        type="password"
        autoComplete="current-password"
        required
      />
    </AuthForm>
  );
}
