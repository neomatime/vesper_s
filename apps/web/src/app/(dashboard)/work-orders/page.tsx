import type { Metadata } from 'next';
import { Suspense } from 'react';
import { PageSkeleton } from '@/components/ui/layout';
import { WorkOrdersPage } from '@/features/work-orders/work-orders-page';

export const metadata: Metadata = { title: 'Work Orders' };

// Workspace data lives in the browser store, so there is nothing to prerender here.
export const instant = false;

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <WorkOrdersPage />
    </Suspense>
  );
}
