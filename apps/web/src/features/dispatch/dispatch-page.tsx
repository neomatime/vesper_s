'use client';

import { CalendarCheck, CalendarDays, CircleCheck, Layers, Plus, Timer, TriangleAlert, Truck, Wrench } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Donut } from '@/components/ui/charts';
import { DataTable, RowAction, type Column } from '@/components/ui/data-table';
import { EmptyState, MiniList, MiniListItem, PageHeader, StatGrid } from '@/components/ui/layout';
import { Modal, useRun } from '@/components/ui/overlay';
import { Button, KpiCard, Panel, StatusBadge } from '@/components/ui/primitives';
import { dispatchWorkOrder } from '@/data/actions';
import { formatDuration, formatRelativeDay, formatTime } from '@/data/format';
import { byId, can, inScope, isOpenWorkOrder, scheduleConflicts, siteName, teamName, withinDays, workOrderSla } from '@/data/selectors';
import { priorities, type WorkOrder } from '@/data/types';
import { useNow } from '@/hooks/use-now';
import { useDb, usePanelParams } from '@/hooks/use-workspace';
import { RecordLink, SiteCell, priorityAccent, priorityRank } from '../shared';
import { TeamSchedule } from '../schedule';
import { ScheduleModal, WorkOrderDrawer, WorkOrderForm } from '../work-orders/work-order-panels';

const DAY = 86_400_000;
const queueStatuses = ['Approved', 'Scheduled', 'In Progress', 'Awaiting Parts', 'Awaiting Approval'];

export function DispatchPage() {
  const db = useDb();
  const now = useNow();
  const run = useRun();
  const panel = usePanelParams();
  const [scheduling, setScheduling] = useState<WorkOrder | null>(null);
  const [picking, setPicking] = useState(false);
  const canDispatch = can(db, 'dispatch.manage');

  const rows = useMemo(() => db.workOrders.filter((w) => inScope(db, w.siteId)), [db]);
  const queue = rows.filter((w) => queueStatuses.includes(w.status));
  const selected = byId(db.workOrders, panel.openId ?? undefined);
  const editing = panel.tab === 'edit' && selected;

  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  const isToday = (iso?: string) => Boolean(iso) && new Date(iso!).getTime() >= today.getTime() && new Date(iso!).getTime() < today.getTime() + DAY;
  const scheduledToday = rows.filter((w) => w.status !== 'Cancelled' && isToday(w.scheduledStart));
  const dispatchedToday = rows.filter((w) => isToday(w.dispatchedAt)).length;
  const completedToday = rows.filter((w) => isToday(w.completedAt)).length;
  const lateStart = queue.filter((w) => w.status === 'Scheduled' && w.scheduledStart && new Date(w.scheduledStart).getTime() < now.getTime() && !w.dispatchedAt);

  const conflictAlerts = queue
    .filter((w) => w.teamId && w.scheduledStart && w.scheduledEnd && isOpenWorkOrder(w))
    .flatMap((w) => scheduleConflicts(db, w.teamId, w.scheduledStart, w.scheduledEnd, w.id).map((msg) => ({ wo: w, msg })));
  const alerts = [
    ...lateStart.map((w) => ({ id: `late-${w.id}`, wo: w, tone: 'danger' as const, text: `${w.ref} passed its planned start without being dispatched.` })),
    ...queue.filter((w) => workOrderSla(w, now) !== 'On track').map((w) => ({ id: `sla-${w.id}`, wo: w, tone: 'danger' as const, text: `${w.ref} is ${workOrderSla(w, now) === 'Breached' ? 'past' : 'at risk of missing'} its SLA.` })),
    ...conflictAlerts.map((c, i) => ({ id: `cf-${c.wo.id}-${i}`, wo: c.wo, tone: 'warning' as const, text: `${c.wo.ref}: ${c.msg}` })),
  ];

  const dispatchDurations = rows.filter((w) => w.dispatchedAt).map((w) => new Date(w.dispatchedAt!).getTime() - new Date(w.createdAt).getTime()).filter((v) => v > 0);
  const avgDispatch = dispatchDurations.length ? dispatchDurations.reduce((a, b) => a + b, 0) / dispatchDurations.length : 0;
  const finished = rows.filter((w) => w.completedAt && w.scheduledEnd);
  const adherence = finished.length ? (finished.filter((w) => new Date(w.completedAt!) <= new Date(w.scheduledEnd!)).length / finished.length) * 100 : 0;
  const dispatchesWeek = rows.filter((w) => withinDays(w.dispatchedAt, 7, now)).length;

  const equipment = db.equipment.filter((e) => inScope(db, e.siteId) && e.status !== 'Decommissioned');
  const eqMix = [
    { label: 'Available', value: equipment.filter((e) => e.status === 'Operational').length },
    { label: 'Under repair', value: equipment.filter((e) => e.status === 'Under Repair').length },
    { label: 'Awaiting parts', value: equipment.filter((e) => e.status === 'Awaiting Parts').length },
    { label: 'Out of service', value: equipment.filter((e) => e.status === 'Out of Service').length },
  ];
  const availablePct = equipment.length ? Math.round((eqMix[0]!.value / equipment.length) * 100) : 0;

  const columns: Column<WorkOrder>[] = [
    { key: 'ref', header: 'Work Order', sortValue: (w) => w.ref, cell: (w) => <span className="font-medium text-charcoal-900">{w.ref}</span> },
    {
      key: 'request',
      header: 'Request',
      sortValue: (w) => byId(db.requests, w.requestId)?.ref ?? '',
      cell: (w) => {
        const r = byId(db.requests, w.requestId);
        return r ? <RecordLink href={`/service-requests?open=${r.id}`}>{r.ref}</RecordLink> : '—';
      },
    },
    { key: 'site', header: 'Site / Area', sortValue: (w) => siteName(db, w.siteId), cell: (w) => <SiteCell db={db} siteId={w.siteId} /> },
    { key: 'service', header: 'Service Type', sortValue: (w) => w.title, cell: (w) => <span className="line-clamp-2 max-w-[11rem]">{w.title}</span> },
    { key: 'priority', header: 'Priority', sortValue: (w) => priorityRank(w.priority), csv: (w) => w.priority, cell: (w) => <StatusBadge status={w.priority} /> },
    {
      key: 'start',
      header: 'Planned Start',
      sortValue: (w) => w.scheduledStart ?? '9999',
      csv: (w) => w.scheduledStart ?? '',
      cell: (w) => (w.scheduledStart ? <span className="inline-flex items-center gap-1.5 whitespace-nowrap"><CalendarDays aria-hidden size={14} className="text-charcoal-500" />{formatRelativeDay(w.scheduledStart, now)}</span> : <span className="text-charcoal-400">Not planned</span>),
    },
    { key: 'team', header: 'Team', sortValue: (w) => teamName(db, w.teamId), cell: (w) => teamName(db, w.teamId) },
    { key: 'status', header: 'Status', sortValue: (w) => w.status, cell: (w) => <StatusBadge status={w.status === 'Scheduled' && !w.dispatchedAt && w.scheduledStart && isToday(w.scheduledStart) ? 'Ready' : w.status} /> },
    {
      key: 'action',
      header: 'Action',
      cell: (w) =>
        canDispatch && w.status === 'Approved' ? (
          <RowAction label="Schedule" variant="primary" onClick={() => setScheduling(w)} />
        ) : canDispatch && w.status === 'Scheduled' && !w.dispatchedAt ? (
          <RowAction label="Dispatch" variant="primary" onClick={() => run(() => dispatchWorkOrder(w.id), `${w.ref} dispatched`)} />
        ) : (
          <RowAction label="View" onClick={() => panel.open(w.id)} />
        ),
    },
  ];

  const ready = queue.filter((w) => w.status === 'Approved');

  return (
    <div className="space-y-5">
      <PageHeader
        section="Operations"
        title="Dispatch & Scheduling"
        description="Plan, assign and dispatch work across teams, equipment and sites."
        actions={
          canDispatch ? (
            <Button variant="primary" icon={Plus} onClick={() => setPicking(true)}>
              Create Dispatch
            </Button>
          ) : null
        }
      />
      <StatGrid>
        <KpiCard icon={CalendarDays} label="Scheduled (Today)" value={scheduledToday.length} />
        <KpiCard icon={Truck} label="Dispatched (Today)" value={dispatchedToday} />
        <KpiCard icon={Wrench} label="In Progress" value={queue.filter((w) => w.status === 'In Progress').length} />
        <KpiCard icon={CircleCheck} label="Completed (Today)" value={completedToday} />
        <KpiCard icon={TriangleAlert} label="At Risk (Schedule)" value={lateStart.length + conflictAlerts.length} tone="danger" />
      </StatGrid>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_22.5rem]">
        <div className="min-w-0 space-y-5">
          <Panel title="Dispatch Queue">
            <DataTable
              rows={queue}
              columns={columns}
              searchText={(w) => `${w.ref} ${byId(db.requests, w.requestId)?.ref ?? ''} ${w.title} ${siteName(db, w.siteId)} ${byId(db.equipment, w.equipmentId)?.tag ?? ''}`}
              searchPlaceholder="Search work orders, requests or equipment…"
              filters={[{ id: 'priority', label: 'All priorities', options: priorities.map((p) => ({ value: p, label: p })), predicate: (w, v) => w.priority === v }]}
              tabs={[
                { id: 'all', label: 'All', filter: () => true },
                { id: 'ready', label: 'Ready to Dispatch', filter: (w) => w.status === 'Approved' || (w.status === 'Scheduled' && !w.dispatchedAt) },
                { id: 'scheduled', label: 'Scheduled', filter: (w) => w.status === 'Scheduled' },
                { id: 'progress', label: 'In Progress', filter: (w) => w.status === 'In Progress' },
                { id: 'hold', label: 'On Hold', filter: (w) => w.status.startsWith('Awaiting') },
              ]}
              onRowClick={(w) => panel.open(w.id)}
              rowAccent={(w) => priorityAccent(w.priority)}
              exportName="dispatch-queue"
              initialSort={{ key: 'priority', dir: 'asc' }}
              pageSize={6}
              emptyTitle="Nothing to dispatch"
              emptyMessage="Approved work orders appear here, ready to schedule."
            />
          </Panel>
          <Panel title="Scheduling" description="Same records as the queue above. Click a booking to open the work order; red outlines mark overlapping bookings.">
            <TeamSchedule db={db} now={now} onOpen={(w) => panel.open(w.id)} />
          </Panel>
        </div>
        <div className="space-y-5">
          <Panel title="Today’s Dispatches" actions={<span className="text-xs text-text-muted">{scheduledToday.length} planned</span>}>
            {scheduledToday.length === 0 ? <p className="py-3 text-sm text-text-muted">No work planned for today.</p> : null}
            <MiniList>
              {scheduledToday.map((w) => (
                <MiniListItem key={w.id} icon={Truck} title={`${siteName(db, w.siteId)} – ${w.title}`} subtitle={`${teamName(db, w.teamId)}${w.dispatchedAt ? ' · dispatched' : ''}`} meta={formatTime(w.scheduledStart)} onClick={() => panel.open(w.id)} />
              ))}
            </MiniList>
          </Panel>
          <Panel title="Equipment Availability">
            <Donut segments={eqMix} centerValue={`${availablePct}%`} centerLabel="Available" size={132} legendFormat={(v, total) => (total ? `${Math.round((v / total) * 100)}%` : '0%')} />
          </Panel>
          <Panel title="Key Alerts" actions={<span className="text-xs text-text-muted">{alerts.length}</span>}>
            {alerts.length === 0 ? <EmptyState icon={CircleCheck} title="No scheduling alerts" /> : null}
            <ul className="space-y-3">
              {alerts.slice(0, 5).map((a) => (
                <li key={a.id}>
                  <button type="button" onClick={() => panel.open(a.wo.id)} className="flex w-full items-start gap-3 rounded-lg text-left hover:bg-mineral-50">
                    <span className={a.tone === 'danger' ? 'mt-0.5 rounded-lg bg-red-50 p-1.5 text-red-600' : 'mt-0.5 rounded-lg bg-amber-50 p-1.5 text-amber-600'}>
                      <TriangleAlert aria-hidden size={16} />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm text-charcoal-900">{a.text}</span>
                      <span className="block text-xs text-text-muted">{siteName(db, a.wo.siteId)}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard icon={Timer} label="Average Time to Dispatch" value={avgDispatch ? formatDuration(avgDispatch) : '—'} hint="Work order created → team dispatched" />
        <KpiCard icon={CalendarCheck} label="Schedule Adherence" value={`${Math.round(adherence)}%`} hint="Completed within the planned window" />
        <KpiCard icon={Layers} label="Ready to Schedule" value={ready.length} hint="Approved, not yet planned" />
        <KpiCard icon={Truck} label="Dispatches This Week" value={dispatchesWeek} hint="Last 7 days" />
      </div>

      <Modal open={picking} onClose={() => setPicking(false)} title="Create dispatch" description="Choose an approved work order to schedule.">
        {ready.length === 0 ? (
          <EmptyState icon={CircleCheck} title="No approved work waiting">
            Approve a work order or service request first.
          </EmptyState>
        ) : (
          <ul className="divide-y divide-border">
            {ready.map((w) => (
              <li key={w.id}>
                <button
                  type="button"
                  onClick={() => {
                    setPicking(false);
                    setScheduling(w);
                  }}
                  className="flex w-full items-center justify-between gap-3 rounded-lg px-2 py-3 text-left hover:bg-mineral-50"
                >
                  <span className="min-w-0">
                    <span className="block text-sm font-medium text-charcoal-900">
                      {w.ref} · {w.title}
                    </span>
                    <span className="block text-xs text-text-muted">{siteName(db, w.siteId)}</span>
                  </span>
                  <StatusBadge status={w.priority} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </Modal>
      {scheduling ? <ScheduleModal db={db} wo={byId(db.workOrders, scheduling.id) ?? scheduling} onClose={() => setScheduling(null)} /> : null}
      {editing ? <WorkOrderForm key={selected.id} db={db} record={selected} onClose={() => panel.setTab()} /> : null}
      {selected && !editing ? <WorkOrderDrawer key={selected.id} db={db} wo={selected} onClose={panel.close} onEdit={() => panel.setTab('edit')} /> : null}
    </div>
  );
}
