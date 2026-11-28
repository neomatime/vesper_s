import type { Metadata } from 'next';
import { Suspense } from 'react';
import { PageSkeleton } from '@/components/ui/layout';
import { MyProfilePage } from '@/features/account/my-profile-page';

export const metadata: Metadata = { title: 'My Profile' };

// Workspace data lives in the browser store, so there is nothing to prerender here.
export const instant = false;

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <MyProfilePage />
    </Suspense>
  );
}
