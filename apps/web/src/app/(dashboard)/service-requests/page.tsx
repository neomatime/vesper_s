import type { Metadata } from 'next';
import { Suspense } from 'react';
import { PageSkeleton } from '@/components/ui/layout';
import { ServiceRequestsPage } from '@/features/service-requests/service-requests-page';

export const metadata: Metadata = { title: 'Service Requests' };

// Workspace data lives in the browser store, so there is nothing to prerender here.
export const instant = false;

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ServiceRequestsPage />
    </Suspense>
  );
}
