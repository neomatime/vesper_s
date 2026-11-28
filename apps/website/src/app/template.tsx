import type { ReactNode } from 'react';
import { PageTransition } from '@/components/motion/PageTransition';

/**
 * Root template: re-mounts only when navigation crosses route groups (for example from a
 * marketing page to Sign in), so those navigations get the same pageEnter transition as
 * navigations within a group (handled by each group's template).
 */
export default function RootTemplate({ children }: Readonly<{ children: ReactNode }>) {
  return <PageTransition>{children}</PageTransition>;
}
