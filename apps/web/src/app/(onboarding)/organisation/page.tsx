import type { Metadata } from 'next';
import { TextField } from '@/components/forms/text-field';
import { OnboardingStep } from '../onboarding-step';

export const metadata: Metadata = { title: 'Organisation' };

export default function OrganisationStepPage() {
  return (
    <OnboardingStep
      current="/organisation"
      title="Your organisation"
      description="Your organisation is the workspace your team shares. Its free trial starts when it is created."
    >
      <TextField label="Organisation name" name="organisationName" autoComplete="organization" />
    </OnboardingStep>
  );
}
