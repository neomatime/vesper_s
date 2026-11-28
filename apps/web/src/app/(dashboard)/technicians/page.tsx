import type { Metadata } from 'next';
import { Suspense } from 'react';
import { PageSkeleton } from '@/components/ui/layout';
import { TechniciansPage } from '@/features/technicians/technicians-page';

export const metadata: Metadata = { title: 'Technicians' };

// Workspace data lives in the browser store, so there is nothing to prerender here.
export const instant = false;

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <TechniciansPage />
    </Suspense>
  );
}
