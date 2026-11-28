import type { Metadata } from 'next';
import { Suspense } from 'react';
import { PageSkeleton } from '@/components/ui/layout';
import { EquipmentPage } from '@/features/equipment/equipment-page';

export const metadata: Metadata = { title: 'Equipment & Repairs' };

// Workspace data lives in the browser store, so there is nothing to prerender here.
export const instant = false;

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <EquipmentPage />
    </Suspense>
  );
}
