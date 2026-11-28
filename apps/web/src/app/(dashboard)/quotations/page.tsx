import type { Metadata } from 'next';
import { Suspense } from 'react';
import { PageSkeleton } from '@/components/ui/layout';
import { QuotationsPage } from '@/features/quotations/quotations-page';

export const metadata: Metadata = { title: 'Quotations' };

// Workspace data lives in the browser store, so there is nothing to prerender here.
export const instant = false;

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <QuotationsPage />
    </Suspense>
  );
}
