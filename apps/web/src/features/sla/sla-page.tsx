'use client';

import { Archive, ArchiveRestore, CalendarClock, CircleCheck, ClipboardCheck, Pencil, Plus, RotateCcw, ShieldAlert, ShieldCheck, TriangleAlert } from 'lucide-react';
import { useMemo, useState } from 'react';
import { DataTable, type Column } from '@/components/ui/data-table';
import { FormDrawer, enumOpts, opts, type FieldDef } from '@/components/ui/form-builder';
import { PageHeader, StatGrid, Tabs } from '@/components/ui/layout';
import { useFeedback, useRun } from '@/components/ui/overlay';
import { Button, KpiCard, Panel, StatusBadge } from '@/components/ui/primitives';
import { acknowledgeSla, archiveCompliance, archiveSlaAck, completeCompliance, saveCompliance, type ComplianceInput } from '@/data/actions';
import { formatDate, formatDateTime } from '@/data/format';
import { byId, can, inScope, requestSla, siteName, slaState, userName, withinDays, workOrderSla, type SlaState } from '@/data/selectors';
import type { ComplianceItem, Database, SlaAcknowledgement } from '@/data/types';
import { useNow } from '@/hooks/use-now';
import { useDb } from '@/hooks/use-workspace';
import { RecordLink, SlaCell, userOptions } from '../shared';

const DAY = 86_400_000;
const categories: ComplianceItem['category'][] = ['Safety file', 'Inspection', 'Certification', 'Insurance', 'Permit'];

interface SlaRow {
  id: string;
  key: string;
  kind: 'Work order' | 'Service request';
  ref: string;
  title: string;
  href: string;
  siteId: string;
  dueAt: string;
  finishedAt?: string;
  state: SlaState;
  ack?: SlaAcknowledgement;
}

function ComplianceForm({ db, record, onClose }: { db: Database; record?: ComplianceItem; onClose: () => void }) {
  const run = useRun();
  const initial: ComplianceInput = record ? { title: record.title, category: record.category, siteId: record.siteId, ownerId: record.ownerId, dueAt: record.dueAt } : { title: '', category: 'Inspection', ownerId: db.currentUserId, dueAt: '' };
  const fields: FieldDef<ComplianceInput>[] = [
    { name: 'title', label: 'Obligation', required: true, wide: true },
    { name: 'category', label: 'Category', type: 'select', required: true, options: enumOpts(categories) },
    { name: 'siteId', label: 'Site', type: 'select', options: opts(db.sites, (s) => s.name), emptyLabel: 'Organisation-wide' },
    { name: 'ownerId', label: 'Owner', type: 'select', required: true, options: userOptions(db) },
    { name: 'dueAt', label: 'Due date', type: 'date', required: true },
  ];
  return (
    <FormDrawer
      open
      onClose={onClose}
      eyebrow="Compliance obligation"
      title={record ? 'Edit obligation' : 'Add obligation'}
      initial={initial}
      fields={fields}
      submitLabel={record ? 'Save' : 'Add'}
      onSubmit={(v) => Boolean(run(() => saveCompliance(v, record?.id), record ? 'Obligation updated' : 'Obligation added'))}
    />
  );
}

export function SlaPage() {
  const db = useDb();
  const now = useNow();
  const run = useRun();
  const { prompt } = useFeedback();
  const [tab, setTab] = useState<'breaches' | 'archive' | 'compliance'>('breaches');
  const [form, setForm] = useState<{ record?: ComplianceItem } | null>(null);
  const canAck = can(db, 'workorders.manage');
  const canCompliance = can(db, 'settings.manage');

  const slaRows = useMemo<SlaRow[]>(() => {
    const ackFor = (key: string) => db.slaAcks.find((a) => a.subjectKey === key);
    const woRows: SlaRow[] = db.workOrders
      .filter((w) => inScope(db, w.siteId) && w.status !== 'Cancelled')
      .map((w) => ({ id: `wo:${w.id}`, key: `wo:${w.id}`, kind: 'Work order' as const, ref: w.ref, title: w.title, href: `/work-orders?open=${w.id}`, siteId: w.siteId, dueAt: w.dueAt, finishedAt: w.completedAt, state: workOrderSla(w, now), ack: ackFor(`wo:${w.id}`) }));
    const srRows: SlaRow[] = db.requests
      .filter((r) => inScope(db, r.siteId) && !r.workOrderId && r.status !== 'Cancelled')
      .map((r) => ({ id: `sr:${r.id}`, key: `sr:${r.id}`, kind: 'Service request' as const, ref: r.ref, title: r.title, href: `/service-requests?open=${r.id}`, siteId: r.siteId, dueAt: r.slaDueAt, finishedAt: r.status === 'Closed' ? r.updatedAt : undefined, state: requestSla(r, db, now), ack: ackFor(`sr:${r.id}`) }));
    return [...woRows, ...srRows];
  }, [db, now]);

  const exceptions = slaRows.filter((r) => ['Breached', 'Missed', 'At risk'].includes(r.state));
  const active = exceptions.filter((r) => !r.ack?.archived);
  const archived = exceptions.filter((r) => r.ack?.archived);
  const finished = slaRows.filter((r) => r.finishedAt && withinDays(r.finishedAt, 30, now));
  const compliance = finished.length ? (finished.filter((r) => r.state === 'Met').length / finished.length) * 100 : 0;
  const obligations = db.compliance.filter((c) => !c.archived);
  const overdueItems = obligations.filter((c) => c.status === 'Open' && new Date(c.dueAt) < now);
  const dueSoon = obligations.filter((c) => c.status === 'Open' && new Date(c.dueAt) >= now && new Date(c.dueAt).getTime() - now.getTime() < 14 * DAY);

  const acknowledge = async (r: SlaRow) => {
    const note = await prompt({ title: `Acknowledge ${r.ref}`, message: `${r.state === 'At risk' ? 'At risk' : 'Breach'} on ${r.title}. Record the cause or action being taken.`, label: 'Note', confirmLabel: 'Acknowledge' });
    if (note) run(() => acknowledgeSla(r.key, note), `${r.ref} acknowledged`);
  };

  const slaColumns: Column<SlaRow>[] = [
    { key: 'ref', header: 'Record', sortValue: (r) => r.ref, cell: (r) => <div><RecordLink href={r.href}>{r.ref}</RecordLink><p className="text-xs text-text-muted">{r.kind}</p></div> },
    { key: 'title', header: 'Issue', sortValue: (r) => r.title, cell: (r) => <span className="line-clamp-2 max-w-[14rem]">{r.title}</span> },
    { key: 'site', header: 'Site', sortValue: (r) => siteName(db, r.siteId), cell: (r) => siteName(db, r.siteId) },
    { key: 'due', header: 'SLA Due', sortValue: (r) => r.dueAt, csv: (r) => r.dueAt, cell: (r) => <div><SlaCell dueAt={r.dueAt} finishedAt={r.finishedAt} now={now} /><p className="text-xs text-text-muted">{formatDateTime(r.dueAt)}</p></div> },
    { key: 'state', header: 'State', sortValue: (r) => r.state, cell: (r) => <StatusBadge status={r.state} /> },
    { key: 'ack', header: 'Acknowledged', sortValue: (r) => (r.ack ? 1 : 0), csv: (r) => (r.ack ? `${userName(db, r.ack.userId)}: ${r.ack.note}` : ''), cell: (r) => (r.ack ? <div className="max-w-[14rem]"><p className="text-sm">{userName(db, r.ack.userId)}</p><p className="line-clamp-1 text-xs text-text-muted">{r.ack.note}</p></div> : <span className="text-xs text-charcoal-500">Not yet</span>) },
    {
      key: 'action',
      header: 'Action',
      cell: (r) =>
        !canAck ? null : !r.ack ? (
          <Button size="xs" variant="primary" icon={ShieldCheck} onClick={() => acknowledge(r)}>
            Acknowledge
          </Button>
        ) : (
          <Button size="xs" icon={r.ack.archived ? ArchiveRestore : Archive} onClick={() => run(() => archiveSlaAck(r.ack!.id, !r.ack!.archived), r.ack!.archived ? 'Restored to active' : 'Moved to archive')}>
            {r.ack.archived ? 'Restore' : 'Archive'}
          </Button>
        ),
    },
  ];

  const complianceColumns: Column<ComplianceItem>[] = [
    { key: 'title', header: 'Obligation', sortValue: (c) => c.title, cell: (c) => <div><p className="font-medium">{c.title}</p><p className="text-xs text-text-muted">{c.category}</p></div> },
    { key: 'site', header: 'Site', sortValue: (c) => siteName(db, c.siteId), cell: (c) => (c.siteId ? siteName(db, c.siteId) : 'Organisation-wide') },
    { key: 'owner', header: 'Owner', sortValue: (c) => userName(db, c.ownerId), cell: (c) => userName(db, c.ownerId) },
    { key: 'due', header: 'Due', sortValue: (c) => c.dueAt, csv: (c) => c.dueAt, cell: (c) => <span className={c.status === 'Open' && new Date(c.dueAt) < now ? 'text-red-700' : ''}>{formatDate(c.dueAt)}</span> },
    { key: 'status', header: 'Status', sortValue: (c) => c.status, cell: (c) => <StatusBadge status={c.archived ? 'Archived' : c.status === 'Open' && new Date(c.dueAt) < now ? 'Overdue' : c.status} /> },
    {
      key: 'action',
      header: 'Action',
      cell: (c) =>
        canCompliance ? (
          <span className="flex gap-1">
            <Button size="xs" variant={c.status === 'Open' ? 'primary' : 'secondary'} icon={c.status === 'Open' ? CircleCheck : RotateCcw} onClick={() => run(() => completeCompliance(c.id, c.status === 'Open'), c.status === 'Open' ? 'Marked complete' : 'Reopened')}>
              {c.status === 'Open' ? 'Complete' : 'Reopen'}
            </Button>
            <Button size="xs" icon={Pencil} aria-label={`Edit ${c.title}`} onClick={() => setForm({ record: c })} />
            <Button size="xs" icon={c.archived ? ArchiveRestore : Archive} aria-label={c.archived ? 'Restore' : 'Archive'} onClick={() => run(() => archiveCompliance(c.id, !c.archived), c.archived ? 'Restored' : 'Archived')} />
          </span>
        ) : null,
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        section="Intelligence"
        title="SLA & Compliance"
        description="Track SLA exceptions, record acknowledgements and manage the compliance obligations that keep you on site."
        actions={
          canCompliance ? (
            <Button variant="primary" icon={Plus} onClick={() => { setTab('compliance'); setForm({}); }}>
              Add obligation
            </Button>
          ) : null
        }
      />
      <StatGrid>
        <KpiCard icon={ShieldCheck} label="SLA Compliance (30 days)" value={`${Math.round(compliance)}%`} hint={`${finished.length} completed records`} />
        <KpiCard icon={ShieldAlert} label="Active Breaches" value={active.filter((r) => ['Breached', 'Missed'].includes(r.state)).length} tone="danger" />
        <KpiCard icon={TriangleAlert} label="At Risk" value={active.filter((r) => r.state === 'At risk').length} tone="warning" />
        <KpiCard icon={ClipboardCheck} label="Unacknowledged" value={active.filter((r) => !r.ack).length} />
        <KpiCard icon={CalendarClock} label="Obligations Overdue" value={overdueItems.length} tone={overdueItems.length ? 'danger' : 'brand'} />
        <KpiCard icon={CalendarClock} label="Obligations Due (14 days)" value={dueSoon.length} />
      </StatGrid>
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_22.5rem]">
        <Panel>
          <Tabs
            value={tab}
            onChange={setTab}
            className="mb-4"
            tabs={[
              { id: 'breaches' as const, label: 'SLA exceptions', count: active.length },
              { id: 'archive' as const, label: 'Archive', count: archived.length },
              { id: 'compliance' as const, label: 'Compliance obligations', count: obligations.length },
            ]}
          />
          {tab === 'breaches' ? (
            <DataTable
              key="b"
              rows={active}
              columns={slaColumns}
              searchText={(r) => `${r.ref} ${r.title} ${siteName(db, r.siteId)}`}
              searchPlaceholder="Search exceptions…"
              tabs={[
                { id: 'all', label: 'All', filter: () => true },
                { id: 'breached', label: 'Breached / missed', filter: (r) => ['Breached', 'Missed'].includes(r.state) },
                { id: 'risk', label: 'At risk', filter: (r) => r.state === 'At risk' },
                { id: 'unack', label: 'Unacknowledged', filter: (r) => !r.ack },
              ]}
              exportName="sla-exceptions"
              initialSort={{ key: 'due', dir: 'asc' }}
              emptyTitle="No SLA exceptions"
              emptyMessage="Everything open is on track."
            />
          ) : null}
          {tab === 'archive' ? (
            <DataTable key="a" rows={archived} columns={slaColumns} searchText={(r) => `${r.ref} ${r.title}`} exportName="sla-archive" emptyTitle="Archive is empty" emptyMessage="Acknowledged exceptions you archive are kept here for audit." />
          ) : null}
          {tab === 'compliance' ? (
            <DataTable
              key="c"
              rows={db.compliance}
              columns={complianceColumns}
              searchText={(c) => `${c.title} ${c.category} ${siteName(db, c.siteId)} ${userName(db, c.ownerId)}`}
              searchPlaceholder="Search obligations…"
              tabs={[
                { id: 'open', label: 'Open', filter: (c) => !c.archived && c.status === 'Open' },
                { id: 'done', label: 'Completed', filter: (c) => !c.archived && c.status === 'Completed' },
                { id: 'arch', label: 'Archived', filter: (c) => c.archived },
              ]}
              exportName="compliance-obligations"
              initialSort={{ key: 'due', dir: 'asc' }}
              emptyTitle="No obligations recorded"
            />
          ) : null}
        </Panel>
        <div className="space-y-5">
          <Panel title="SLA Targets" actions={<RecordLink href="/settings?tab=sla" className="text-sm">Edit rules →</RecordLink>}>
            <ul className="divide-y divide-border text-sm">
              {db.slaRules.map((r) => (
                <li key={r.id} className="flex items-center justify-between py-2.5">
                  <span className="flex items-center gap-2">
                    <StatusBadge status={r.priority} /> {r.name}
                  </span>
                  <span className="text-charcoal-700">
                    {r.responseHours} h / {r.resolutionHours} h
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-xs text-text-muted">Response / resolution. Agreement targets apply where an agreement covers the site.</p>
          </Panel>
          <Panel title="Obligations Due Soon">
            {[...overdueItems, ...dueSoon].length === 0 ? <p className="text-sm text-text-muted">Nothing overdue or due in 14 days.</p> : null}
            <ul className="space-y-2.5">
              {[...overdueItems, ...dueSoon].map((c) => (
                <li key={c.id} className="flex items-start justify-between gap-2 text-sm">
                  <span>
                    {c.title}
                    <span className="block text-xs text-text-muted">{userName(db, c.ownerId)}</span>
                  </span>
                  <StatusBadge status={slaState(c.dueAt, undefined, now) === 'Breached' ? 'Overdue' : formatDate(c.dueAt)} />
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>
      {form ? <ComplianceForm key={form.record?.id ?? 'new'} db={db} record={form.record && byId(db.compliance, form.record.id)} onClose={() => setForm(null)} /> : null}
    </div>
  );
}
