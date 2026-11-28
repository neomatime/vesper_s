'use client';

import {
  ArrowRight,
  Boxes,
  CalendarDays,
  CircleCheck,
  CircleDollarSign,
  ClipboardList,
  Clock,
  FileCheck,
  FileText,
  ScanSearch,
  ShieldCheck,
  Truck,
  Wrench,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { Donut } from '@/components/ui/charts';
import { RowAction } from '@/components/ui/data-table';
import { Tabs } from '@/components/ui/layout';
import { Card, KpiCard, Panel, ProgressBar, StatusBadge, cx } from '@/components/ui/primitives';
import { formatDuration, formatMoneyShort } from '@/data/format';
import {
  agreementState,
  byId,
  inScope,
  isOpenRequest,
  isOpenWorkOrder,
  lineTotals,
  siteName,
  stockStatus,
  workOrderSla,
} from '@/data/selectors';
import type { Priority, WorkOrder } from '@/data/types';
import { useNow } from '@/hooks/use-now';
import { useDb } from '@/hooks/use-workspace';
import { InsightPanel, RecordLink, SiteCell, SimulatedNotice, SlaCell, priorityAccent } from '../shared';

const DAY = 86_400_000;

const workflow = [
  { key: 'request', label: 'Request', sub: 'From customer', icon: FileText, href: '/service-requests' },
  { key: 'assess', label: 'Assess', sub: 'Scope & cost', icon: ScanSearch, href: '/service-requests' },
  { key: 'approve', label: 'Approve', sub: 'Quote / agreement', icon: CircleCheck, href: '/quotations' },
  { key: 'dispatch', label: 'Dispatch', sub: 'Team & parts', icon: Truck, href: '/dispatch-scheduling' },
  { key: 'repair', label: 'Repair', sub: 'Execute & log', icon: Wrench, href: '/work-orders' },
  { key: 'close', label: 'Close', sub: 'Verify & invoice', icon: ShieldCheck, href: '/invoices-payments' },
] as const;

export function OverviewPage() {
  const db = useDb();
  const now = useNow();
  const router = useRouter();
  const [queueTab, setQueueTab] = useState<Priority>('Urgent');

  const requests = db.requests.filter((r) => inScope(db, r.siteId));
  const workOrders = useMemo(() => db.workOrders.filter((w) => inScope(db, w.siteId)), [db]);
  const openWos = workOrders.filter(isOpenWorkOrder);
  const openRequests = requests.filter(isOpenRequest);
  const atRisk = openWos.filter((w) => ['At risk', 'Breached'].includes(workOrderSla(w, now)));
  const pipeline = db.quotations
    .filter((q) => q.status === 'Sent' && inScope(db, q.siteId))
    .reduce((s, q) => s + lineTotals(q.lines, 0).subtotal, 0);

  // Workflow counts at each stage, from live records.
  const stageCounts: Record<string, number> = {
    request: openRequests.filter((r) => r.status === 'New').length,
    assess: openRequests.filter((r) => ['Triage', 'Assessment'].includes(r.status)).length,
    approve: openRequests.filter((r) => ['Awaiting Quotation', 'Awaiting Approval'].includes(r.status)).length + openWos.filter((w) => w.status === 'Draft').length,
    dispatch: openWos.filter((w) => ['Approved', 'Scheduled'].includes(w.status)).length,
    repair: openWos.filter((w) => ['In Progress', 'Awaiting Parts', 'Awaiting Approval'].includes(w.status)).length,
    close: workOrders.filter((w) => w.status === 'Completed' || w.status === 'Verified' || (w.status === 'Closed' && !w.invoiceId)).length,
  };
  const busiest = Object.entries(stageCounts).sort((a, b) => b[1] - a[1])[0]?.[0];

  const queue = openWos
    .filter((w) => w.priority === queueTab)
    .sort((a, b) => a.dueAt.localeCompare(b.dueAt));
  const queueCount = (p: Priority) => openWos.filter((w) => w.priority === p).length;

  const teamStatus = ['On Site', 'In Transit', 'Available', 'Off Duty'].map((status) => ({
    label: status,
    value: db.technicians.filter((t) => t.status !== 'Inactive' && (t.status === 'On Leave' ? status === 'Off Duty' : byId(db.teams, t.teamId)?.status === status)).length,
  }));
  const activeTechs = teamStatus.reduce((s, t) => s + t.value, 0);

  const finished = workOrders.filter((w) => w.completedAt && now.getTime() - new Date(w.completedAt).getTime() < 30 * DAY);
  const slaCompliance = finished.length ? (finished.filter((w) => workOrderSla(w, now) === 'Met').length / finished.length) * 100 : 0;
  const firstFix = finished.length ? (finished.filter((w) => !w.notes.some((n) => /revisit|return visit/i.test(n.text))).length / finished.length) * 100 : 0;
  const responses = workOrders
    .filter((w) => w.dispatchedAt && w.requestId)
    .map((w) => new Date(w.dispatchedAt!).getTime() - new Date(byId(db.requests, w.requestId)?.createdAt ?? w.createdAt).getTime())
    .filter((v) => v > 0);
  const avgResponse = responses.length ? responses.reduce((a, b) => a + b, 0) / responses.length : 0;

  const recurring = db.equipment.filter((e) => workOrders.filter((w) => w.equipmentId === e.id).length + requests.filter((r) => r.equipmentId === e.id && !r.workOrderId).length >= 2).length;
  const stockAlerts = db.inventory.filter((i) => !i.archived && stockStatus(db, i.id).status !== 'In stock').length;
  const upcoming = openWos.filter((w) => w.scheduledStart && new Date(w.scheduledStart).getTime() >= now.getTime() && new Date(w.scheduledStart).getTime() < now.getTime() + 7 * DAY).length;
  const expiring = db.agreements.filter((a) => agreementState(a, now) === 'Expiring').length;

  const activeSites = db.sites.filter((s) => s.active && inScope(db, s.id));
  const busySiteIds = new Set(openWos.map((w) => w.siteId));
  const riskSiteIds = new Set(atRisk.map((w) => w.siteId));
  const firstRisk = atRisk[0];

  return (
    <div className="space-y-5">
      {/* Hero */}
      <Card className="relative overflow-hidden">
        <div className="relative z-10 max-w-[38rem] px-7 py-7">
          <p className="flex items-center gap-3 text-[0.72rem] font-medium uppercase tracking-[0.18em] text-charcoal-700">
            Operations overview <span aria-hidden className="h-px w-10 bg-brand-700" />
          </p>
          <h1 className="mt-3 text-[2.2rem] font-light leading-tight tracking-tight text-charcoal-900 sm:text-[2.6rem]">Keep mining operations running.</h1>
          <p className="mt-2 text-[0.95rem] text-charcoal-700">Manage service requests, repairs, teams and performance across all your mining contracts.</p>
        </div>
        <div
          aria-hidden
          className="absolute inset-y-0 right-0 hidden w-[48%] md:block"
          style={{ clipPath: 'polygon(22% 0, 100% 0, 100% 100%, 0 100%)' }}
        >
          <Image src="/images/overview-hero.webp" alt="" fill sizes="50vw" className="object-cover" priority />
          <span className="absolute inset-y-0 left-0 w-[30%] bg-gradient-to-r from-surface via-surface/40 to-transparent" />
        </div>
        <span aria-hidden className="absolute inset-y-0 right-[44%] hidden w-[5%] -skew-x-[22deg] bg-brand-700/80 md:block" />
        <span aria-hidden className="absolute inset-y-0 right-[41%] hidden w-[2.5%] -skew-x-[22deg] bg-brand-400/60 md:block" />
      </Card>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_22.5rem]">
        <div className="min-w-0 space-y-5">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <KpiCard icon={CalendarDays} label="Open Requests" value={openRequests.length} onClick={() => router.push('/service-requests')} />
            <KpiCard icon={Wrench} label="Active Work Orders" value={openWos.length} onClick={() => router.push('/work-orders')} />
            <KpiCard icon={Clock} label="SLA At Risk" value={atRisk.length} tone={atRisk.length ? 'danger' : 'brand'} onClick={() => router.push('/slas-compliance')} />
            <KpiCard icon={CircleDollarSign} label="Quotes Awaiting Decision" value={formatMoneyShort(pipeline)} hint="Excl. VAT, sent quotations" onClick={() => router.push('/quotations')} />
          </div>

          <Panel title="Service Workflow" actions={<RecordLink href="/work-orders" className="text-sm">View All Work Orders →</RecordLink>}>
            <ol className="grid grid-cols-2 gap-3 sm:grid-cols-3 2xl:grid-cols-6">
              {workflow.map((step) => {
                const Icon = step.icon;
                const highlight = step.key === busiest && stageCounts[step.key]! > 0;
                return (
                  <li key={step.key}>
                    <Link
                      href={step.href}
                      className={cx(
                        'flex h-full flex-col items-center rounded-xl border px-3 py-3.5 text-center transition-colors duration-150',
                        highlight ? 'border-brand-600 bg-brand-50/70' : 'border-border hover:border-brand-200 hover:bg-mineral-50',
                      )}
                    >
                      <Icon aria-hidden size={24} strokeWidth={1.5} className="text-brand-700" />
                      <span className="mt-2 text-sm font-medium text-charcoal-900">{step.label}</span>
                      <span className="text-xs text-text-muted">{step.sub}</span>
                      <span className={cx('mt-2 inline-flex h-6 min-w-6 items-center justify-center rounded-full px-2 text-xs font-medium', stageCounts[step.key] ? 'bg-brand-700 text-white' : 'bg-mineral-100 text-charcoal-600')}>
                        {stageCounts[step.key]}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ol>
            <p className="mt-3 text-xs text-text-muted">Counts are open records at each stage. The highlighted stage currently holds the most work.</p>
          </Panel>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
            <Panel title="Priority Work Queue">
              <Tabs<Priority>
                value={queueTab}
                onChange={setQueueTab}
                tabs={(['Urgent', 'High', 'Normal', 'Low'] as Priority[]).map((p) => ({ id: p, label: p, count: queueCount(p) }))}
              />
              <ul className="mt-1">
                {queue.slice(0, 4).map((w: WorkOrder) => (
                  <li key={w.id} className="relative grid grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_auto] items-center gap-3 border-b border-border/70 py-3 pl-4 last:border-0 sm:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_6.5rem_auto]">
                    <span aria-hidden className={cx('absolute bottom-3 left-0 top-3 w-[3px] rounded-full', priorityAccent(w.priority))} />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-charcoal-900">{w.ref}</p>
                      <p className="truncate text-xs text-text-muted">{w.title}</p>
                    </div>
                    <SiteCell db={db} siteId={w.siteId} />
                    <span className="hidden text-sm sm:block">
                      <SlaCell dueAt={w.dueAt} now={now} />
                    </span>
                    <RowAction
                      label={w.status === 'Approved' ? 'Schedule' : w.status === 'Scheduled' ? 'Dispatch' : 'Track'}
                      variant="primary"
                      onClick={() => router.push(`/work-orders?open=${w.id}`)}
                    />
                  </li>
                ))}
                {queue.length === 0 ? <li className="py-8 text-center text-sm text-text-muted">No open {queueTab.toLowerCase()} work orders.</li> : null}
              </ul>
              {queue.length > 4 ? (
                <RecordLink href="/work-orders" className="mt-2 inline-block text-sm">
                  {queue.length - 4} more →
                </RecordLink>
              ) : null}
            </Panel>
            <Panel title="Field Teams" actions={<RecordLink href="/field-teams" className="text-sm">View Teams →</RecordLink>}>
              <Donut segments={teamStatus} centerValue={activeTechs} centerLabel="Technicians" size={132} />
              <SimulatedNotice>Team status is reported by dispatchers, not tracked live.</SimulatedNotice>
            </Panel>
          </div>

          <Panel title="Key Insights">
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              {[
                { icon: Wrench, label: 'Equipment with Recurring Issues', value: recurring, href: '/equipment-repairs' },
                { icon: Boxes, label: 'Spare Parts Alerts', value: stockAlerts, href: '/inventory-spare-parts' },
                { icon: CalendarDays, label: 'Upcoming Services (Next 7 Days)', value: upcoming, href: '/dispatch-scheduling' },
                { icon: FileCheck, label: 'Expiring Agreements (Next 30 Days)', value: expiring, href: '/service-agreements' },
              ].map((k) => (
                <Link key={k.label} href={k.href} className="group rounded-xl border border-border p-4 transition-colors duration-150 hover:border-brand-200 hover:bg-mineral-50">
                  <div className="flex items-start gap-3">
                    <k.icon aria-hidden size={22} strokeWidth={1.5} className="mt-0.5 shrink-0 text-brand-700" />
                    <span className="text-sm text-charcoal-700">{k.label}</span>
                  </div>
                  <div className="mt-3 flex items-center gap-3">
                    <span className="text-[1.8rem] font-light leading-none text-charcoal-900">{k.value}</span>
                    <ArrowRight aria-hidden size={16} className="text-brand-700 transition-transform duration-150 group-hover:translate-x-0.5" />
                  </div>
                </Link>
              ))}
            </div>
          </Panel>
        </div>

        <div className="space-y-5">
          <InsightPanel
            message={
              firstRisk
                ? `${atRisk.length} work order${atRisk.length === 1 ? ' is' : 's are'} at risk of or past SLA breach. Most urgent: ${firstRisk.ref} at ${siteName(db, firstRisk.siteId)}, ${workOrderSla(firstRisk, now) === 'Breached' ? 'already overdue' : `due in ${formatDuration(new Date(firstRisk.dueAt).getTime() - now.getTime())}`}.`
                : 'All open work orders are on track against their SLA targets.'
            }
            action={firstRisk ? { label: `Review ${firstRisk.ref}`, href: `/work-orders?open=${firstRisk.id}` } : undefined}
          />

          <Panel title="Active Sites" actions={<RecordLink href="/customers" className="text-sm">All Sites →</RecordLink>}>
            <div className="relative h-48 overflow-hidden rounded-xl bg-[radial-gradient(circle_at_30%_40%,#d9c7a6,transparent_60%),radial-gradient(circle_at_75%_60%,#cdb48d,transparent_55%),linear-gradient(135deg,#e8dcc4,#c9b28c)]">
              <svg aria-hidden viewBox="0 0 100 60" preserveAspectRatio="none" className="absolute inset-0 h-full w-full opacity-30">
                {[8, 16, 24, 32].map((r) => (
                  <ellipse key={r} cx="35" cy="32" rx={r * 1.4} ry={r} fill="none" stroke="#7a5f3a" strokeWidth="0.3" />
                ))}
                {[6, 12, 18].map((r) => (
                  <ellipse key={r} cx="78" cy="22" rx={r * 1.2} ry={r * 0.8} fill="none" stroke="#7a5f3a" strokeWidth="0.3" />
                ))}
              </svg>
              {activeSites.map((site) => (
                <Link
                  key={site.id}
                  href={`/customers?open=${site.customerId}`}
                  className="absolute flex -translate-x-1/2 -translate-y-full items-center gap-1"
                  style={{ left: `${Math.min(88, Math.max(10, site.mapX))}%`, top: `${Math.min(88, Math.max(22, site.mapY + 10))}%` }}
                  title={`${site.name} — ${busySiteIds.has(site.id) ? 'open work' : 'no open work'}`}
                >
                  <span className={cx('h-3.5 w-3.5 rounded-full border-2 border-white shadow', riskSiteIds.has(site.id) ? 'bg-amber-500' : busySiteIds.has(site.id) ? 'bg-brand-700' : 'bg-charcoal-400')} />
                  <span className="whitespace-nowrap rounded-md bg-black/70 px-1.5 py-0.5 text-[0.65rem] text-white">{site.code}</span>
                </Link>
              ))}
            </div>
            <p className="mt-2 text-[0.7rem] text-text-muted">Schematic layout, not to scale. Green: open work · amber: SLA risk · grey: no open work.</p>
          </Panel>

          <Panel title={<>Performance <span className="text-sm text-text-muted">(last 30 days)</span></>}>
            {[
              { label: 'SLA Compliance', value: `${Math.round(slaCompliance)}%`, pct: slaCompliance },
              { label: 'First-Time Fix Rate', value: `${Math.round(firstFix)}%`, pct: firstFix },
              { label: 'Average Response Time', value: avgResponse ? formatDuration(avgResponse) : '—', pct: avgResponse ? Math.max(5, 100 - (avgResponse / (24 * 3_600_000)) * 100) : 0 },
            ].map((m) => (
              <div key={m.label} className="mb-4 last:mb-0">
                <div className="mb-1.5 flex justify-between text-sm">
                  <span className="text-charcoal-700">{m.label}</span>
                  <span className="text-base text-charcoal-900">{m.value}</span>
                </div>
                <ProgressBar value={m.pct} />
              </div>
            ))}
            <RecordLink href="/performance" className="mt-2 inline-block text-sm">
              Open Performance →
            </RecordLink>
          </Panel>

          <Panel title="Recent Requests">
            <ul className="space-y-2.5">
              {[...requests]
                .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
                .slice(0, 4)
                .map((r) => (
                  <li key={r.id} className="flex items-center justify-between gap-2 text-sm">
                    <RecordLink href={`/service-requests?open=${r.id}`}>{r.ref}</RecordLink>
                    <span className="min-w-0 flex-1 truncate text-charcoal-700">{r.title}</span>
                    <StatusBadge status={r.status} />
                  </li>
                ))}
            </ul>
          </Panel>
          <p className="flex items-center gap-1.5 px-1 text-xs text-text-muted">
            <ClipboardList aria-hidden size={13} /> All figures are calculated live from the demonstration records.
          </p>
        </div>
      </div>
    </div>
  );
}
