import { TRIAL_LENGTH_DAYS } from '@vesper-s/shared-types';
import { Card } from '@vesper-s/ui-web';
import type { Metadata } from 'next';
import { PageHeader } from '@/components/layout/page-header';
import { getNavItem } from '@/components/navigation/navigation';
import { Notice } from '@/components/ui/notice';

const item = getNavItem('billing');

export const metadata: Metadata = { title: item.title };

export default function BillingPage() {
  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        breadcrumb="Account / Billing"
        title={item.title}
        description={item.description}
      />
      <Card className="flex flex-col gap-4 p-8">
        <h2 className="text-lg text-text">Subscription</h2>
        <p className="text-sm text-text-muted">
          Each organisation starts on a {TRIAL_LENGTH_DAYS}-day free trial. Trial status, plan
          selection and payment methods will be shown here.
        </p>
        <Notice>
          Billing is not connected yet. Plans and prices are managed in the billing provider
          configuration, not in application code.
        </Notice>
      </Card>
    </div>
  );
}
