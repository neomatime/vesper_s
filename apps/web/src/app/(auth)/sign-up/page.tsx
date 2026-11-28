import type { Metadata } from 'next';
import { SignUpForm } from '@/components/auth/auth-forms';

export const metadata: Metadata = {
  title: 'Create your account',
  description: 'Create your VESPER S organisation and start a 30-day free trial. No credit card required.',
};

export default function SignUpPage() {
  return <SignUpForm />;
}
