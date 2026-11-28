import type { ReactNode } from 'react';
import { AuthLayout } from '@/components/auth/auth-layout';

/** Sign in, create account, password reset and email verification share one persistent shell. */
export default function AuthGroupLayout({ children }: Readonly<{ children: ReactNode }>) {
  return <AuthLayout>{children}</AuthLayout>;
}
