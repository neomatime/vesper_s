import type { Metadata } from 'next';
import Link from 'next/link';
import { AuthForm } from '@/components/forms/auth-form';
import { TextField } from '@/components/forms/text-field';

export const metadata: Metadata = { title: 'Reset your password' };

export default function ForgotPasswordPage() {
  return (
    <AuthForm
      title="Reset your password"
      description="Enter your work email and we will send you a reset link."
      submitLabel="Send reset link"
      footer={
        <Link href="/sign-in" className="text-brand-700 hover:underline">
          Back to sign in
        </Link>
      }
    >
      <TextField label="Work email" name="email" type="email" autoComplete="email" required />
    </AuthForm>
  );
}
