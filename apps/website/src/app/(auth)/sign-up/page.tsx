import { SignUpForm } from '@/components/auth/SignUpForm';
import { pageMetadata } from '@/lib/metadata';

export const metadata = pageMetadata({
  title: 'Create your account',
  description:
    'Create your VESPER S organisation and start a 30-day free trial. No credit card required.',
  path: '/sign-up',
});

export default function SignUpPage() {
  return <SignUpForm />;
}
