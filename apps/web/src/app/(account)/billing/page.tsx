import { redirect } from 'next/navigation';

/** Billing lives in Settings → Billing & Subscription. */
export default function BillingPage() {
  redirect('/settings?tab=billing');
}
