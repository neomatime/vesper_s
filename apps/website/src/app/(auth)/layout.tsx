import type { ReactNode } from 'react';
import { AuthLayout } from '@/components/auth/AuthLayout';

export default function AuthGroupLayout({ children }: Readonly<{ children: ReactNode }>) {
  return <AuthLayout>{children}</AuthLayout>;
}
