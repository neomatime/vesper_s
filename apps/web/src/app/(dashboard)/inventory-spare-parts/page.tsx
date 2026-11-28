import type { Metadata } from 'next';
import { ModulePage } from '@/components/layout/module-page';
import { getNavItem } from '@/components/navigation/navigation';

const item = getNavItem('inventory-spare-parts');

export const metadata: Metadata = { title: item.title };

export default function Page() {
  return <ModulePage item={item} />;
}
