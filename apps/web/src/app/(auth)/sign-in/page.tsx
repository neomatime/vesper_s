import type { Metadata } from 'next';
import { SignInForm } from '@/components/auth/auth-forms';

export const metadata: Metadata = { title: 'Sign in', description: 'Sign in to your VESPER S account.' };

export default function SignInPage() {
  return <SignInForm />;
}
