'use client';

import { Lock } from 'lucide-react';
import Link from 'next/link';
import { DataTable, type Column } from '@/components/ui/data-table';
import { PageHeader } from '@/components/ui/layout';
import { InlineNotice } from '@/components/ui/overlay';
import { Badge, Panel } from '@/components/ui/primitives';
import { formatDateTime } from '@/data/format';
import { userName } from '@/data/selectors';
import type { Activity, Database } from '@/data/types';
import { useDb } from '@/hooks/use-workspace';

const entityRoutes: Record<string, string> = {
  'Service request': '/service-requests',
  'Work order': '/work-orders',
  Quotation: '/quotations',
  'Service agreement': '/service-agreements',
  Invoice: '/invoices-payments',
  Customer: '/customers',
  'Field team': '/field-teams',
  Technician: '/technicians',
  Equipment: '/equipment-repairs',
  Workshop: '/workshops',
  'Inventory item': '/inventory-spare-parts',
  Stock: '/inventory-spare-parts',
  'Service provider': '/service-providers',
};

/** Read-only audit table, shared by Activity History and Settings → Audit & Activity Log. */
export function ActivityTable({ db, pageSize = 12 }: { db: Database; pageSize?: number }) {
  const columns: Column<Activity>[] = [
    { key: 'at', header: 'When', sortValue: (a) => a.at, csv: (a) => a.at, cell: (a) => <span className="whitespace-nowrap">{formatDateTime(a.at)}</span> },
    { key: 'user', header: 'User', sortValue: (a) => userName(db, a.userId), cell: (a) => userName(db, a.userId) },
    { key: 'entity', header: 'Area', sortValue: (a) => a.entity, cell: (a) => <Badge>{a.entity}</Badge> },
    { key: 'action', header: 'Action', sortValue: (a) => a.action, cell: (a) => <span className="font-medium">{a.action}</span> },
    {
      key: 'ref',
      header: 'Record',
      sortValue: (a) => a.ref ?? '',
      cell: (a) => {
        const base = entityRoutes[a.entity];
        const exists = a.entityId && base;
        return exists ? (
          <Link href={`${base}?open=${a.entityId}`} className="font-medium text-brand-800 hover:underline">
            {a.ref ?? 'Open'}
          </Link>
        ) : (
          (a.ref ?? '—')
        );
      },
    },
    { key: 'summary', header: 'Details', sortValue: (a) => a.summary, cell: (a) => <span className="line-clamp-2 max-w-[22rem] text-charcoal-700">{a.summary}</span> },
  ];
  const entities = Array.from(new Set(db.activity.map((a) => a.entity))).sort();
  return (
    <DataTable
      rows={db.activity}
      columns={columns}
      searchText={(a) => `${a.action} ${a.entity} ${a.ref ?? ''} ${a.summary} ${userName(db, a.userId)}`}
      searchPlaceholder="Search activity…"
      filters={[
        { id: 'user', label: 'All users', options: db.users.map((u) => ({ value: u.id, label: u.name })), predicate: (a, v) => a.userId === v },
        { id: 'entity', label: 'All areas', options: entities.map((e) => ({ value: e, label: e })), predicate: (a, v) => a.entity === v },
      ]}
      tabs={[
        { id: 'all', label: 'All', filter: () => true },
        { id: 'mine', label: 'My activity', filter: (a) => a.userId === db.currentUserId },
      ]}
      exportName="activity-history"
      initialSort={{ key: 'at', dir: 'desc' }}
      pageSize={pageSize}
      compact
      emptyTitle="No activity yet"
      emptyMessage="Actions you take in the workspace are recorded here automatically."
    />
  );
}

export function ActivityHistoryPage() {
  const db = useDb();
  return (
    <div className="space-y-5">
      <PageHeader section="Account" title="Activity History" description="A read-only record of every change made in this workspace, generated automatically as people work." />
      <InlineNotice>
        <span className="inline-flex items-center gap-1.5">
          <Lock aria-hidden size={13} /> Entries are created automatically and cannot be edited or deleted. In this demo the log is stored in your browser and resets with the demo data.
        </span>
      </InlineNotice>
      <Panel>
        <ActivityTable db={db} />
      </Panel>
    </div>
  );
}
