import { AuthLayout } from '@/components/auth/AuthLayout';
import { SignInForm } from '@/components/auth/SignInForm';
import { pageMetadata } from '@/lib/metadata';

export const metadata = pageMetadata({
  title: 'Sign in',
  description: 'Sign in to your VESPER S account.',
  path: '/sign-in',
});

export default function SignInPage() {
  return (
    <AuthLayout active="sign-in" subtitle="Access your VESPER S account.">
      <SignInForm />
    </AuthLayout>
  );
}
