import type { Metadata } from 'next';
import { Suspense } from 'react';
import { PageSkeleton } from '@/components/ui/layout';
import { PerformancePage } from '@/features/performance/performance-page';

export const metadata: Metadata = { title: 'Performance' };

// Workspace data lives in the browser store, so there is nothing to prerender here.
export const instant = false;

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <PerformancePage />
    </Suspense>
  );
}
