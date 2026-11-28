'use client';

import { CalendarCheck, CalendarDays, ClipboardList, Clock, Layers, Plus, TriangleAlert, Truck, Wrench } from 'lucide-react';
import { useMemo } from 'react';
import { Donut } from '@/components/ui/charts';
import { DataTable, RowAction, type Column } from '@/components/ui/data-table';
import { MiniList, MiniListItem, PageHeader, StatGrid } from '@/components/ui/layout';
import { Button, KpiCard, Panel, ProgressBar, StatusBadge, Trend } from '@/components/ui/primitives';
import { formatRelativeDay } from '@/data/format';
import { byId, can, inScope, isOpenWorkOrder, siteName, teamName, withinDays, workOrderProgress, workOrderSla } from '@/data/selectors';
import { priorities, type WorkOrder } from '@/data/types';
import { useNow } from '@/hooks/use-now';
import { useDb, usePanelParams } from '@/hooks/use-workspace';
import { InsightPanel, RecordLink, SiteCell, SlaCell, priorityAccent, priorityRank } from '../shared';
import { WorkOrderDrawer, WorkOrderForm } from './work-order-panels';

const DAY = 86_400_000;

export function WorkOrdersPage() {
  const db = useDb();
  const now = useNow();
  const panel = usePanelParams();
  const rows = useMemo(() => db.workOrders.filter((w) => inScope(db, w.siteId)), [db]);
  const open = rows.filter(isOpenWorkOrder);
  const selected = byId(db.workOrders, panel.openId ?? undefined);
  const editing = panel.tab === 'edit' && selected;

  const startOfToday = new Date(now);
  startOfToday.setHours(0, 0, 0, 0);
  const dueToday = open.filter((w) => new Date(w.dueAt).getTime() < startOfToday.getTime() + DAY).length;
  const atRisk = open.filter((w) => ['At risk', 'Breached'].includes(workOrderSla(w, now)));
  const completedWeek = rows.filter((w) => withinDays(w.completedAt, 7, now)).length;
  const completedPrevWeek = rows.filter((w) => w.completedAt && !withinDays(w.completedAt, 7, now) && withinDays(w.completedAt, 14, now)).length;
  const finished = rows.filter((w) => w.completedAt);
  const avgDays = finished.length ? finished.reduce((s, w) => s + (new Date(w.completedAt!).getTime() - new Date(w.createdAt).getTime()), 0) / finished.length / DAY : 0;
  const firstTimeFix = finished.length ? (finished.filter((w) => !w.notes.some((n) => /revisit|return visit/i.test(n.text))).length / finished.length) * 100 : 0;

  const mix = ['Draft', 'Approved', 'Scheduled', 'In Progress', 'Awaiting Parts', 'Awaiting Approval', 'Completed', 'Verified', 'Closed'].map((status) => ({
    label: status,
    value: rows.filter((w) => w.status === status).length,
  }));
  const upcoming = open
    .filter((w) => w.scheduledStart && new Date(w.scheduledStart).getTime() >= now.getTime() - 4 * 3_600_000)
    .sort((a, b) => a.scheduledStart!.localeCompare(b.scheduledStart!))
    .slice(0, 4);

  const columns: Column<WorkOrder>[] = [
    { key: 'ref', header: 'Work Order ID', sortValue: (w) => w.ref, cell: (w) => <span className="font-medium text-charcoal-900">{w.ref}</span> },
    {
      key: 'request',
      header: 'Linked Request',
      sortValue: (w) => byId(db.requests, w.requestId)?.ref ?? '',
      cell: (w) => {
        const r = byId(db.requests, w.requestId);
        return r ? <RecordLink href={`/service-requests?open=${r.id}`}>{r.ref}</RecordLink> : <span className="text-charcoal-400">—</span>;
      },
    },
    { key: 'site', header: 'Site / Customer', sortValue: (w) => siteName(db, w.siteId), cell: (w) => <SiteCell db={db} siteId={w.siteId} /> },
    { key: 'title', header: 'Service', sortValue: (w) => w.title, cell: (w) => <span className="line-clamp-2 max-w-[12rem]">{w.title}</span> },
    { key: 'team', header: 'Assigned Team', sortValue: (w) => teamName(db, w.teamId), cell: (w) => teamName(db, w.teamId) },
    { key: 'priority', header: 'Priority', sortValue: (w) => priorityRank(w.priority), csv: (w) => w.priority, cell: (w) => <StatusBadge status={w.priority} /> },
    { key: 'status', header: 'Status', sortValue: (w) => w.status, cell: (w) => <StatusBadge status={w.status} /> },
    { key: 'due', header: 'Due Date', sortValue: (w) => w.dueAt, csv: (w) => w.dueAt, cell: (w) => <SlaCell dueAt={w.dueAt} finishedAt={w.completedAt} now={now} /> },
    {
      key: 'progress',
      header: 'Progress',
      sortValue: (w) => workOrderProgress(w),
      cell: (w) => (
        <div className="w-24">
          <span className="text-xs tabular-nums text-charcoal-800">{workOrderProgress(w)}%</span>
          <ProgressBar value={workOrderProgress(w)} className="mt-1" />
        </div>
      ),
    },
    {
      key: 'action',
      header: 'Action',
      cell: (w) => (
        <RowAction
          label={w.status === 'Awaiting Approval' ? 'Review' : w.status === 'In Progress' ? 'Track' : w.status === 'Approved' ? 'Schedule' : 'View'}
          variant={w.status === 'Approved' ? 'primary' : 'outline'}
          onClick={() => panel.open(w.id)}
        />
      ),
    },
  ];

  const tabs = [
    { id: 'all', label: 'All', filter: () => true },
    ...(['Draft', 'Approved', 'Scheduled', 'In Progress', 'Awaiting Parts', 'Awaiting Approval', 'Completed', 'Verified', 'Closed'] as const).map((s) => ({
      id: s,
      label: s,
      filter: (w: WorkOrder) => w.status === s,
    })),
  ];

  const urgentRisk = atRisk.slice(0, 2).map((w) => `${siteName(db, w.siteId)} (${w.ref})`);

  return (
    <div className="space-y-5">
      <PageHeader
        section="Operations"
        title="Work Orders"
        description="Manage approved service work, assign teams, track execution progress and monitor completion against SLA commitments."
        actions={
          can(db, 'workorders.manage') ? (
            <Button variant="primary" icon={Plus} onClick={panel.create}>
              New work order
            </Button>
          ) : null
        }
      />
      <StatGrid>
        <KpiCard icon={ClipboardList} label="Open Work Orders" value={open.length} />
        <KpiCard icon={CalendarDays} label="Due Today" value={dueToday} />
        <KpiCard icon={Layers} label="Awaiting Parts" value={open.filter((w) => w.status === 'Awaiting Parts').length} />
        <KpiCard icon={TriangleAlert} label="SLA At Risk" value={atRisk.length} tone="danger" />
        <KpiCard icon={Wrench} label="In Progress" value={open.filter((w) => w.status === 'In Progress').length} />
        <KpiCard icon={CalendarCheck} label="Completed This Week" value={completedWeek} />
      </StatGrid>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_22.5rem]">
        <Panel title="Work Order Register">
          <DataTable
            rows={rows}
            columns={columns}
            searchText={(w) => `${w.ref} ${byId(db.requests, w.requestId)?.ref ?? ''} ${w.title} ${siteName(db, w.siteId)} ${byId(db.customers, w.customerId)?.name ?? ''} ${w.serviceType}`}
            searchPlaceholder="Search by work order, request, site, customer or service…"
            filters={[{ id: 'priority', label: 'All priorities', options: priorities.map((p) => ({ value: p, label: p })), predicate: (w, v) => w.priority === v }]}
            tabs={tabs}
            onRowClick={(w) => panel.open(w.id)}
            rowAccent={(w) => priorityAccent(w.priority)}
            exportName="work-orders"
            initialSort={{ key: 'due', dir: 'asc' }}
            emptyTitle="No work orders yet"
            emptyMessage="Approve a service request or create a work order directly."
          />
        </Panel>
        <div className="space-y-5">
          <Panel title="Work Order Mix">
            <Donut segments={mix.filter((m) => m.value > 0)} centerValue={rows.length} centerLabel="Work Orders" size={140} />
          </Panel>
          <Panel title="Upcoming Dispatches" actions={<RecordLink href="/dispatch-scheduling" className="text-sm">View Schedule →</RecordLink>}>
            {upcoming.length === 0 ? <p className="py-4 text-sm text-text-muted">Nothing scheduled.</p> : null}
            <MiniList>
              {upcoming.map((w) => (
                <MiniListItem
                  key={w.id}
                  icon={Truck}
                  title={siteName(db, w.siteId)}
                  subtitle={`${teamName(db, w.teamId)} · ${w.title}`}
                  meta={<span className="whitespace-nowrap text-xs">{formatRelativeDay(w.scheduledStart, now)}</span>}
                  onClick={() => panel.open(w.id)}
                />
              ))}
            </MiniList>
          </Panel>
          <InsightPanel
            message={
              atRisk.length
                ? `${atRisk.length} open work order${atRisk.length === 1 ? ' is' : 's are'} at risk of or past SLA breach. Prioritise ${urgentRisk.join(' and ')}.`
                : 'No open work orders are at risk of SLA breach right now.'
            }
            action={atRisk.length ? { label: 'View SLA breaches', href: '/slas-compliance' } : undefined}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        <KpiCard icon={Clock} label="Average Completion Time" value={`${avgDays.toFixed(1)} days`} hint="Created to completed, all completed work" />
        <KpiCard icon={Layers} label="First-Time Fix Rate" value={`${Math.round(firstTimeFix)}%`} hint="Completed without a recorded revisit" />
        <KpiCard
          icon={CalendarCheck}
          label="Completed (last 7 days)"
          value={completedWeek}
          trend={completedPrevWeek ? <Trend value={((completedWeek - completedPrevWeek) / completedPrevWeek) * 100} /> : undefined}
          hint="Compared with the previous 7 days"
        />
      </div>

      {panel.isNew ? <WorkOrderForm db={db} onClose={panel.close} /> : null}
      {editing ? <WorkOrderForm key={selected.id} db={db} record={selected} onClose={() => panel.setTab()} /> : null}
      {selected && !editing ? <WorkOrderDrawer key={selected.id} db={db} wo={selected} onClose={panel.close} onEdit={() => panel.setTab('edit')} /> : null}
    </div>
  );
}
