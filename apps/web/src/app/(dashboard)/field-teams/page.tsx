import type { Metadata } from 'next';
import { Suspense } from 'react';
import { PageSkeleton } from '@/components/ui/layout';
import { FieldTeamsPage } from '@/features/field-teams/field-teams-page';

export const metadata: Metadata = { title: 'Field Teams' };

// Workspace data lives in the browser store, so there is nothing to prerender here.
export const instant = false;

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <FieldTeamsPage />
    </Suspense>
  );
}
