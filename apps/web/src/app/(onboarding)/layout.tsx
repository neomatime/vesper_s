import { Wordmark } from '@vesper-s/ui-web';
import type { ReactNode } from 'react';

/** Guided setup after sign-up: organisation, business details, team invites. */
export default function OnboardingLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <div className="min-h-screen bg-background px-6 py-10">
      <div className="mx-auto max-w-2xl">
        <Wordmark tagline="Set up your organisation" />
        <div className="mt-12">{children}</div>
      </div>
    </div>
  );
}
