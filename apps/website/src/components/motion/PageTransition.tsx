import { ViewTransition, type ReactNode } from 'react';

/**
 * pageEnter: on client-side navigation the outgoing page fades out quickly and the new
 * page fades up (see `.vs-page` in app/motion.css). Uses the browser View Transitions API
 * through React; browsers without it navigate instantly. Not applied on first load.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter="vs-page" exit="vs-page" default="none">
      {children}
    </ViewTransition>
  );
}
