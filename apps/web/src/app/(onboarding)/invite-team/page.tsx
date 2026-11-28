import type { Metadata } from 'next';
import { TextField } from '@/components/forms/text-field';
import { OnboardingStep } from '../onboarding-step';

export const metadata: Metadata = { title: 'Invite your team' };

export default function InviteTeamStepPage() {
  return (
    <OnboardingStep
      current="/invite-team"
      title="Invite your team"
      description="Invite administrators, operations managers, supervisors and technicians. Technicians use the VESPER S mobile app."
    >
      <TextField label="Team member email" name="inviteEmail" type="email" />
    </OnboardingStep>
  );
}
