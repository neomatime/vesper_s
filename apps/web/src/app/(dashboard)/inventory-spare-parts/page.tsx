import type { Metadata } from 'next';
import { Suspense } from 'react';
import { PageSkeleton } from '@/components/ui/layout';
import { InventoryPage } from '@/features/inventory/inventory-page';

export const metadata: Metadata = { title: 'Inventory & Spare Parts' };

// Workspace data lives in the browser store, so there is nothing to prerender here.
export const instant = false;

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <InventoryPage />
    </Suspense>
  );
}
