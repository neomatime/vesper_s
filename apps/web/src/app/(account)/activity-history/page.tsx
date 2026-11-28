import type { Metadata } from 'next';
import { Suspense } from 'react';
import { PageSkeleton } from '@/components/ui/layout';
import { ActivityHistoryPage } from '@/features/account/activity-history-page';

export const metadata: Metadata = { title: 'Activity History' };

// Workspace data lives in the browser store, so there is nothing to prerender here.
export const instant = false;

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ActivityHistoryPage />
    </Suspense>
  );
}
