import type { Metadata } from 'next';
import { TextField } from '@/components/forms/text-field';
import { OnboardingStep } from '../onboarding-step';

export const metadata: Metadata = { title: 'Business details' };

export default function BusinessDetailsStepPage() {
  return (
    <OnboardingStep
      current="/business-details"
      title="Business details"
      description="Used on quotations and invoices. Required fields are to be confirmed (see docs/App-Flow.md)."
    >
      <TextField label="Registered business name" name="legalName" />
      <TextField label="Business address" name="address" autoComplete="street-address" />
      <TextField label="Contact phone" name="phone" type="tel" autoComplete="tel" />
    </OnboardingStep>
  );
}
