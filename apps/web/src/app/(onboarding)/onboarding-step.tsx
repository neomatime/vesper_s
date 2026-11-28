import { buttonClassName, Card, cx } from '@vesper-s/ui-web';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { Notice } from '@/components/ui/notice';
import { onboardingSteps, type OnboardingHref } from './steps';

/** Frame for one onboarding step, with progress and next-step navigation. */
export function OnboardingStep({
  current,
  title,
  description,
  children,
}: {
  current: OnboardingHref;
  title: string;
  description: string;
  children?: ReactNode;
}) {
  const index = onboardingSteps.findIndex((step) => step.href === current);
  const next = onboardingSteps[index + 1];
  return (
    <div className="flex flex-col gap-8">
      <ol className="flex flex-wrap gap-2 text-xs">
        {onboardingSteps.map((step, i) => (
          <li
            key={step.href}
            className={cx(
              'rounded-full border px-3 py-1',
              i === index
                ? 'border-brand-600 bg-accent-surface text-brand-800'
                : 'border-border text-text-muted',
            )}
          >
            {i + 1}. {step.title}
          </li>
        ))}
      </ol>
      <Card className="flex flex-col gap-6 p-8">
        <div>
          <h1 className="text-3xl text-text">{title}</h1>
          <p className="mt-2 text-text-muted">{description}</p>
        </div>
        {children}
        <Notice>Onboarding details are not saved yet — this flow is a scaffold.</Notice>
        <div className="flex justify-end">
          <Link href={next ? next.href : '/overview'} className={buttonClassName('primary')}>
            {next ? 'Continue' : 'Go to dashboard'}
          </Link>
        </div>
      </Card>
    </div>
  );
}
