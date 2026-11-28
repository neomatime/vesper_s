import type { Metadata } from 'next';
import { Suspense } from 'react';
import { PageSkeleton } from '@/components/ui/layout';
import { InvoicesPage } from '@/features/invoices/invoices-page';

export const metadata: Metadata = { title: 'Invoices & Payments' };

// Workspace data lives in the browser store, so there is nothing to prerender here.
export const instant = false;

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <InvoicesPage />
    </Suspense>
  );
}
