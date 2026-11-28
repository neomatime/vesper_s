import type { Metadata } from 'next';
import { Suspense } from 'react';
import { PageSkeleton } from '@/components/ui/layout';
import { WorkshopsPage } from '@/features/workshops/workshops-page';

export const metadata: Metadata = { title: 'Workshops' };

// Workspace data lives in the browser store, so there is nothing to prerender here.
export const instant = false;

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <WorkshopsPage />
    </Suspense>
  );
}
