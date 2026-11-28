import { LegalPending } from '@/components/marketing/LegalPending';
import { pageMetadata } from '@/lib/metadata';

export const metadata = pageMetadata({
  title: 'Terms of Service',
  description: 'VESPER S Terms of Service.',
  path: '/legal/terms',
  index: false,
});

export default function TermsPage() {
  return (
    <LegalPending
      title="Terms of Service"
      scope="use of the VESPER S platform, the organisation-level free trial, subscriptions and billing, and the responsibilities of account owners and their users"
    />
  );
}
