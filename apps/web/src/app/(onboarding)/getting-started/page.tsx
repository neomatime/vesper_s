import type { Metadata } from 'next';
import { OnboardingStep } from '../onboarding-step';

export const metadata: Metadata = { title: 'Getting started' };

const firstSteps = [
  'Add your first customer and mine site',
  'Register equipment you service',
  'Create a service request or work order',
  'Assign the work to a technician on mobile',
];

export default function GettingStartedStepPage() {
  return (
    <OnboardingStep
      current="/getting-started"
      title="You're ready to go"
      description="Suggested first steps for your organisation."
    >
      <ul className="list-inside list-disc space-y-1 text-sm text-text">
        {firstSteps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ul>
    </OnboardingStep>
  );
}
