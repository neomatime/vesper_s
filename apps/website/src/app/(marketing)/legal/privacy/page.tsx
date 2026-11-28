import { LegalPending } from '@/components/marketing/LegalPending';
import { pageMetadata } from '@/lib/metadata';

export const metadata = pageMetadata({
  title: 'Privacy Policy',
  description: 'VESPER S Privacy Policy.',
  path: '/legal/privacy',
  index: false,
});

export default function PrivacyPage() {
  return (
    <LegalPending
      title="Privacy Policy"
      scope="what personal information VESPER S collects, how it is used and protected, and your rights under the Protection of Personal Information Act (POPIA)"
    />
  );
}
