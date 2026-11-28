import type { ReactNode } from 'react';
import { PageTransition } from '@/components/motion/PageTransition';

/** Templates re-mount on every navigation, so each page gets the pageEnter transition. */
export default function Template({ children }: Readonly<{ children: ReactNode }>) {
  return <PageTransition>{children}</PageTransition>;
}
