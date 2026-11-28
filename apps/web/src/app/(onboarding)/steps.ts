export const onboardingSteps = [
  { href: '/organisation', title: 'Organisation' },
  { href: '/business-details', title: 'Business details' },
  { href: '/invite-team', title: 'Invite your team' },
  { href: '/getting-started', title: 'Getting started' },
] as const;

export type OnboardingHref = (typeof onboardingSteps)[number]['href'];
