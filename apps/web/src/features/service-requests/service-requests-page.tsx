'use client';

import {
  Ban,
  CalendarDays,
  CircleCheck,
  Clock,
  FilePen,
  FileText,
  Layers,
  Pencil,
  Plus,
  SquarePlus,
  Trash2,
  TriangleAlert,
  Wrench,
  ClipboardList,
} from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useMemo } from 'react';
import { Donut } from '@/components/ui/charts';
import { DataTable, RowAction, type Column } from '@/components/ui/data-table';
import { FormDrawer, enumOpts, type FieldDef } from '@/components/ui/form-builder';
import { MiniList, MiniListItem, PageHeader, StatGrid } from '@/components/ui/layout';
import { Drawer, InlineNotice, useFeedback, useRun } from '@/components/ui/overlay';
import { Button, DetailList, KpiCard, Panel, SectionTitle, StatusBadge } from '@/components/ui/primitives';
import {
  advanceRequest,
  approveRequest,
  cancelRequest,
  deleteRequest,
  quoteRequest,
  saveRequest,
  type RequestInput,
} from '@/data/actions';
import { formatDateTime, formatDuration, formatRelativeDay } from '@/data/format';
import {
  authorisingAgreement,
  byId,
  can,
  customerName,
  inScope,
  isOpenRequest,
  requestSla,
  siteName,
  teamName,
  withinDays,
} from '@/data/selectors';
import { priorities, serviceTypes, type Database, type ServiceRequest } from '@/data/types';
import { useNow } from '@/hooks/use-now';
import { useDb, usePanelParams } from '@/hooks/use-workspace';
import { ActivityFeed, InsightPanel, RecordLink, SiteCell, SlaCell, equipmentOptions, priorityAccent, priorityRank, siteOptions } from '../shared';

const DAY = 86_400_000;
const channels = ['Phone', 'Email', 'Customer portal', 'On site'] as const;

function RequestForm({ db, record, onClose, presetEquipmentId }: { db: Database; record?: ServiceRequest; onClose: () => void; presetEquipmentId?: string }) {
  const run = useRun();
  const router = useRouter();
  const initial: RequestInput = record
    ? {
        title: record.title,
        description: record.description,
        siteId: record.siteId,
        equipmentId: record.equipmentId,
        serviceType: record.serviceType,
        priority: record.priority,
        channel: record.channel,
        reportedBy: record.reportedBy,
      }
    : {
        title: '',
        description: '',
        siteId: byId(db.equipment, presetEquipmentId)?.siteId ?? '',
        equipmentId: byId(db.equipment, presetEquipmentId)?.id,
        serviceType: 'Repair',
        priority: db.organisation.defaultPriority,
        channel: 'Phone',
        reportedBy: '',
      };
  const fields = (v: RequestInput): FieldDef<RequestInput>[] => [
    { name: 'title', label: 'Issue', required: true, wide: true, placeholder: 'e.g. Conveyor belt tear on CV-12' },
    { name: 'siteId', label: 'Site', type: 'select', required: true, options: siteOptions(db), wide: true },
    { name: 'equipmentId', label: 'Equipment', type: 'select', options: equipmentOptions(db, v.siteId), emptyLabel: 'Not equipment-specific' },
    { name: 'serviceType', label: 'Category', type: 'select', required: true, options: enumOpts(serviceTypes) },
    { name: 'priority', label: 'Priority', type: 'select', required: true, options: enumOpts(priorities), hint: 'Sets the SLA due time from your SLA rules.' },
    { name: 'channel', label: 'Received via', type: 'select', required: true, options: enumOpts(channels) },
    { name: 'reportedBy', label: 'Reported by', required: true, wide: true },
    { name: 'description', label: 'Description', type: 'textarea', wide: true },
  ];
  return (
    <FormDrawer
      open
      onClose={onClose}
      eyebrow="Service request"
      title={record ? `Edit ${record.ref}` : 'New service request'}
      initial={initial}
      fields={fields}
      submitLabel={record ? 'Save changes' : 'Log request'}
      onSubmit={(values) => {
        const equipmentOk = values.equipmentId && byId(db.equipment, values.equipmentId)?.siteId === values.siteId;
        const saved = run(() => saveRequest({ ...values, equipmentId: equipmentOk ? values.equipmentId : undefined }, record?.id), record ? 'Request updated' : (r) => `${r.ref} logged`);
        if (saved && !record) router.replace(`/service-requests?open=${saved.id}`, { scroll: false });
        return Boolean(saved) && Boolean(record);
      }}
    />
  );
}

function RequestDrawer({ db, sr, onClose, onEdit }: { db: Database; sr: ServiceRequest; onClose: () => void; onEdit: () => void }) {
  const run = useRun();
  const router = useRouter();
  const now = useNow();
  const { confirm, prompt } = useFeedback();
  const canManage = can(db, 'requests.manage');
  const wo = byId(db.workOrders, sr.workOrderId);
  const quotation = byId(db.quotations, sr.quotationId);
  const agreement = byId(db.agreements, sr.agreementId);
  const authorising = authorisingAgreement(db, sr.siteId, now);
  const early = ['New', 'Triage', 'Assessment'].includes(sr.status);
  const equipment = byId(db.equipment, sr.equipmentId);

  return (
    <Drawer
      open
      onClose={onClose}
      width="lg"
      eyebrow={`Service request · ${sr.serviceType}`}
      title={`${sr.ref} · ${sr.title}`}
      subtitle={
        <span className="flex flex-wrap items-center gap-2">
          <StatusBadge status={sr.status} />
          <StatusBadge status={sr.priority} />
          <span className="inline-flex items-center gap-1 text-charcoal-700">
            SLA: <SlaCell dueAt={sr.slaDueAt} finishedAt={wo?.completedAt ?? (sr.status === 'Closed' ? sr.updatedAt : undefined)} now={now} />
          </span>
        </span>
      }
      footer={
        canManage || can(db, 'commercial.manage') || can(db, 'workorders.manage') ? (
          <>
            {early && canManage ? (
              <Button icon={Pencil} onClick={onEdit} className="mr-auto">
                Edit
              </Button>
            ) : null}
            {isOpenRequest(sr) && !wo && canManage ? (
              <Button
                variant="danger"
                icon={Ban}
                onClick={async () => {
                  const reason = await prompt({ title: `Cancel ${sr.ref}?`, message: 'The request stays on record as Cancelled.', label: 'Reason', confirmLabel: 'Cancel request', tone: 'danger' });
                  if (reason) run(() => cancelRequest(sr.id, reason), `${sr.ref} cancelled`);
                }}
              >
                Cancel
              </Button>
            ) : null}
            {sr.status === 'New' && !sr.quotationId && canManage ? (
              <Button
                variant="danger"
                icon={Trash2}
                onClick={async () => {
                  if (await confirm({ title: `Delete ${sr.ref}?`, message: 'Use this only for duplicates or mistakes. This cannot be undone.', confirmLabel: 'Delete', tone: 'danger' })) {
                    if (run(() => deleteRequest(sr.id), `${sr.ref} deleted`) !== undefined) onClose();
                  }
                }}
              >
                Delete
              </Button>
            ) : null}
            {sr.status === 'New' && canManage ? <Button onClick={() => run(() => advanceRequest(sr.id, 'Triage'), `${sr.ref} moved to triage`)}>Start triage</Button> : null}
            {['New', 'Triage'].includes(sr.status) && canManage ? <Button onClick={() => run(() => advanceRequest(sr.id, 'Assessment'), `${sr.ref} in assessment`)}>Assess</Button> : null}
            {early && !sr.quotationId && can(db, 'commercial.manage') ? (
              <Button
                icon={FilePen}
                onClick={() => {
                  const q = run(() => quoteRequest(sr.id), (x) => `${x.ref} drafted`);
                  if (q) router.push(`/quotations?open=${q.id}`);
                }}
              >
                Create quotation
              </Button>
            ) : null}
            {isOpenRequest(sr) && !wo && can(db, 'workorders.manage') && (authorising || quotation?.status === 'Accepted') ? (
              <Button
                variant="primary"
                icon={CircleCheck}
                onClick={() => {
                  const created = run(() => approveRequest(sr.id), (w) => `Approved — ${w.ref} created`);
                  if (created) router.push(`/work-orders?open=${created.id}`);
                }}
              >
                Approve & create work order
              </Button>
            ) : null}
            {wo ? (
              <Button variant="primary" icon={ClipboardList} onClick={() => router.push(`/work-orders?open=${wo.id}`)}>
                Open {wo.ref}
              </Button>
            ) : null}
          </>
        ) : (
          <p className="mr-auto text-xs text-text-muted">Your role can view this request but not change it.</p>
        )
      }
    >
      {isOpenRequest(sr) && !wo ? (
        authorising ? (
          <InlineNotice title="Covered by an agreement" className="mb-5">
            {authorising.ref} ({authorising.title}) authorises work at this site without a quotation. You can approve directly.
          </InlineNotice>
        ) : quotation?.status === 'Accepted' ? (
          <InlineNotice title="Quotation accepted" className="mb-5">
            {quotation.ref} was accepted by the customer. Approve to create the work order.
          </InlineNotice>
        ) : (
          <InlineNotice tone="warning" title="Approval needed" className="mb-5">
            No active agreement authorises work at this site. Send a quotation and record the customer’s acceptance before approving.
          </InlineNotice>
        )
      ) : null}
      {sr.status === 'Cancelled' ? (
        <InlineNotice tone="warning" title="Cancelled" className="mb-5">
          {sr.cancelReason}
        </InlineNotice>
      ) : null}
      <DetailList
        items={[
          ['Customer', <RecordLink key="c" href={`/customers?open=${sr.customerId}`}>{customerName(db, sr.customerId)}</RecordLink>],
          ['Site', siteName(db, sr.siteId)],
          ['Equipment', equipment ? <RecordLink href={`/equipment-repairs?open=${equipment.id}`}>{`${equipment.tag} — ${equipment.name}`}</RecordLink> : 'Not equipment-specific'],
          ['Received', `${formatDateTime(sr.createdAt)} via ${sr.channel}`],
          ['Reported by', sr.reportedBy],
          ['SLA due', formatDateTime(sr.slaDueAt)],
          ['Agreement', agreement ? <RecordLink href={`/service-agreements?open=${agreement.id}`}>{agreement.ref}</RecordLink> : 'None'],
          ['Quotation', quotation ? <RecordLink href={`/quotations?open=${quotation.id}`}>{`${quotation.ref} (${quotation.status})`}</RecordLink> : 'None'],
          ['Work order', wo ? <RecordLink href={`/work-orders?open=${wo.id}`}>{`${wo.ref} (${wo.status})`}</RecordLink> : 'Not yet created'],
          ['Team', wo ? teamName(db, wo.teamId) : '—'],
        ]}
      />
      {sr.description ? (
        <>
          <SectionTitle>Description</SectionTitle>
          <p className="whitespace-pre-line text-sm text-charcoal-800">{sr.description}</p>
        </>
      ) : null}
      <SectionTitle>Lifecycle</SectionTitle>
      <ol className="flex flex-wrap gap-1.5 text-xs">
        {['New', 'Triage', 'Assessment', sr.agreementId && !sr.quotationId ? null : 'Awaiting Approval', 'Approved', 'Scheduled', 'In Progress', 'Closed']
          .filter(Boolean)
          .map((step) => (
            <li key={step} className={step === sr.status || (step === 'Awaiting Approval' && sr.status === 'Awaiting Quotation') ? 'rounded-md bg-brand-700 px-2 py-1 text-white' : 'rounded-md bg-mineral-100 px-2 py-1 text-charcoal-700'}>
              {step}
            </li>
          ))}
      </ol>
      <SectionTitle>Activity</SectionTitle>
      <ActivityFeed db={db} entityId={sr.id} />
      {wo ? (
        <p className="mt-3 text-xs text-text-muted">
          Work activity is recorded on <RecordLink href={`/work-orders?open=${wo.id}`}>{wo.ref}</RecordLink>.
        </p>
      ) : null}
    </Drawer>
  );
}

export function ServiceRequestsPage() {
  const db = useDb();
  const now = useNow();
  const panel = usePanelParams();
  const presetEquipmentId = useSearchParams().get('equipment') ?? undefined;
  const rows = useMemo(() => db.requests.filter((r) => inScope(db, r.siteId)), [db]);
  const open = rows.filter(isOpenRequest);
  const selected = byId(db.requests, panel.openId ?? undefined);
  const editing = panel.tab === 'edit' && selected;

  const startOfToday = new Date(now);
  startOfToday.setHours(0, 0, 0, 0);
  const newToday = rows.filter((r) => new Date(r.createdAt) >= startOfToday).length;
  const atRisk = open.filter((r) => ['At risk', 'Breached'].includes(requestSla(r, db, now)));
  const weekEnd = startOfToday.getTime() + 7 * DAY;
  const scheduledWeek = rows.filter((r) => {
    const wo = byId(db.workOrders, r.workOrderId);
    return wo?.scheduledStart && new Date(wo.scheduledStart).getTime() >= startOfToday.getTime() && new Date(wo.scheduledStart).getTime() < weekEnd;
  }).length;
  const converted = rows.filter((r) => r.workOrderId);
  const conversion = converted
    .map((r) => {
      const wo = byId(db.workOrders, r.workOrderId);
      return wo ? new Date(wo.createdAt).getTime() - new Date(r.createdAt).getTime() : null;
    })
    .filter((v): v is number => v !== null && v >= 0);
  const avgConversion = conversion.length ? conversion.reduce((a, b) => a + b, 0) / conversion.length : 0;
  const critical = rows.filter((r) => byId(db.equipment, r.equipmentId)?.criticality === 'Critical' && withinDays(r.createdAt, 30, now)).length;

  const mixGroups: Array<[string, ServiceRequest['status'][]]> = [
    ['New', ['New']],
    ['Triage & assessment', ['Triage', 'Assessment']],
    ['Awaiting quote / approval', ['Awaiting Quotation', 'Awaiting Approval']],
    ['Approved', ['Approved']],
    ['Scheduled', ['Scheduled']],
    ['In Progress', ['In Progress']],
    ['Closed', ['Closed']],
  ];
  const upcoming = db.workOrders
    .filter((w) => w.requestId && inScope(db, w.siteId) && w.scheduledStart && new Date(w.scheduledStart).getTime() >= now.getTime() - 4 * 3_600_000 && !['Completed', 'Verified', 'Closed', 'Cancelled'].includes(w.status))
    .sort((a, b) => a.scheduledStart!.localeCompare(b.scheduledStart!))
    .slice(0, 3);

  const columns: Column<ServiceRequest>[] = [
    { key: 'ref', header: 'Request ID', sortValue: (r) => r.ref, cell: (r) => <span className="font-medium text-charcoal-900">{r.ref}</span> },
    { key: 'site', header: 'Site / Customer', sortValue: (r) => siteName(db, r.siteId), cell: (r) => <SiteCell db={db} siteId={r.siteId} /> },
    { key: 'title', header: 'Issue', sortValue: (r) => r.title, cell: (r) => <span className="line-clamp-2 max-w-[14rem]">{r.title}</span> },
    { key: 'type', header: 'Category', sortValue: (r) => r.serviceType, cell: (r) => r.serviceType },
    { key: 'priority', header: 'Priority', sortValue: (r) => priorityRank(r.priority), csv: (r) => r.priority, cell: (r) => <StatusBadge status={r.priority} /> },
    { key: 'status', header: 'Status', sortValue: (r) => r.status, cell: (r) => <StatusBadge status={r.status} /> },
    { key: 'sla', header: 'SLA Due', sortValue: (r) => r.slaDueAt, csv: (r) => r.slaDueAt, cell: (r) => <SlaCell dueAt={r.slaDueAt} finishedAt={byId(db.workOrders, r.workOrderId)?.completedAt ?? (r.status === 'Closed' ? r.updatedAt : undefined)} now={now} /> },
    { key: 'reported', header: 'Reported by', sortValue: (r) => r.reportedBy, cell: (r) => <span className="whitespace-nowrap">{r.reportedBy}</span> },
    {
      key: 'action',
      header: 'Action',
      cell: (r) => (
        <RowAction
          label={r.status === 'New' ? 'Triage' : ['Triage', 'Assessment', 'Awaiting Approval'].includes(r.status) ? 'Review' : r.status === 'In Progress' ? 'Track' : 'View'}
          variant={r.status === 'New' ? 'primary' : 'outline'}
          onClick={() => panel.open(r.id)}
        />
      ),
    },
  ];

  const tabGroups: Array<[string, ServiceRequest['status'][]]> = [
    ['New', ['New']],
    ['Triaged', ['Triage', 'Assessment']],
    ['Awaiting Quote', ['Awaiting Quotation', 'Awaiting Approval']],
    ['Approved', ['Approved']],
    ['Scheduled', ['Scheduled']],
    ['In Progress', ['In Progress']],
    ['Closed', ['Closed', 'Cancelled']],
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        section="Operations"
        title="Service Requests"
        description="Manage inbound mining service requests, triage issues, track response commitments and move work into execution."
        actions={
          can(db, 'requests.manage') ? (
            <Button variant="primary" icon={Plus} onClick={panel.create}>
              New request
            </Button>
          ) : null
        }
      />
      <StatGrid>
        <KpiCard icon={FileText} label="Open Requests" value={open.length} />
        <KpiCard icon={SquarePlus} label="New Today" value={newToday} />
        <KpiCard icon={Layers} label="Awaiting Triage" value={open.filter((r) => ['New', 'Triage'].includes(r.status)).length} />
        <KpiCard icon={TriangleAlert} label="SLA At Risk" value={atRisk.length} tone="danger" />
        <KpiCard icon={FilePen} label="Quotation Pending" value={open.filter((r) => ['Awaiting Quotation', 'Awaiting Approval'].includes(r.status)).length} />
        <KpiCard icon={CalendarDays} label="Scheduled This Week" value={scheduledWeek} />
      </StatGrid>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_22.5rem]">
        <Panel title="Request Register">
          <DataTable
            rows={rows}
            columns={columns}
            searchText={(r) => `${r.ref} ${r.title} ${siteName(db, r.siteId)} ${customerName(db, r.customerId)} ${r.reportedBy}`}
            searchPlaceholder="Search by request, site, customer or issue…"
            filters={[{ id: 'priority', label: 'All priorities', options: enumOpts(priorities), predicate: (r, v) => r.priority === v }]}
            tabs={[{ id: 'all', label: 'All', filter: () => true }, ...tabGroups.map(([label, statuses]) => ({ id: label, label, filter: (r: ServiceRequest) => statuses.includes(r.status) }))]}
            onRowClick={(r) => panel.open(r.id)}
            rowAccent={(r) => (isOpenRequest(r) ? priorityAccent(r.priority) : undefined)}
            exportName="service-requests"
            initialSort={{ key: 'ref', dir: 'desc' }}
            emptyTitle="No service requests"
            emptyMessage="Log the first request from a customer call, email or site visit."
          />
        </Panel>
        <div className="space-y-5">
          <Panel title="Request Mix">
            <Donut segments={mixGroups.map(([label, s]) => ({ label, value: rows.filter((r) => s.includes(r.status)).length })).filter((s) => s.value)} centerValue={rows.length} centerLabel="Requests" size={140} />
          </Panel>
          <Panel title="Upcoming Visits" actions={<RecordLink href="/dispatch-scheduling" className="text-sm">View Schedule →</RecordLink>}>
            {upcoming.length === 0 ? <p className="py-3 text-sm text-text-muted">No visits scheduled.</p> : null}
            <MiniList>
              {upcoming.map((w) => (
                <MiniListItem key={w.id} icon={CalendarDays} title={siteName(db, w.siteId)} subtitle={`${w.serviceType} · ${w.title}`} meta={<span className="whitespace-nowrap text-xs">{formatRelativeDay(w.scheduledStart, now)}</span>} onClick={() => panel.open(w.requestId!)} />
              ))}
            </MiniList>
          </Panel>
          <InsightPanel
            message={
              atRisk.length
                ? `${atRisk.length} open request${atRisk.length === 1 ? ' is' : 's are'} approaching or past the SLA due time. Prioritise ${atRisk
                    .slice(0, 2)
                    .map((r) => `${r.ref} (${siteName(db, r.siteId)})`)
                    .join(' and ')} for same-day action.`
                : `No open requests are at risk. ${open.filter((r) => r.status === 'New').length} new request(s) are waiting for triage.`
            }
            action={atRisk[0] ? { label: `Open ${atRisk[0].ref}`, href: `/service-requests?open=${atRisk[0].id}` } : undefined}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        <KpiCard icon={Wrench} label="Critical Equipment Requests" value={critical} hint="On critical equipment, last 30 days" />
        <KpiCard icon={Clock} label="Average Time to Work Order" value={avgConversion ? formatDuration(avgConversion) : '—'} hint="From request logged to work order created" />
        <KpiCard icon={ClipboardList} label="Requests Converted to Work Orders" value={converted.length} hint={`${rows.length ? Math.round((converted.length / rows.length) * 100) : 0}% of requests in view`} />
      </div>

      {panel.isNew ? <RequestForm db={db} presetEquipmentId={presetEquipmentId} onClose={panel.close} /> : null}
      {editing ? <RequestForm key={selected.id} db={db} record={selected} onClose={() => panel.setTab()} /> : null}
      {selected && !editing ? <RequestDrawer key={selected.id} db={db} sr={selected} onClose={panel.close} onEdit={() => panel.setTab('edit')} /> : null}
    </div>
  );
}
