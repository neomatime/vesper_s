'use client';

import { CalendarClock, CircleCheck, Hourglass, OctagonX, Pencil, Plus, Trash2, Wrench, Cog, FileText } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useMemo } from 'react';
import { Donut, HBarList } from '@/components/ui/charts';
import { DataTable, RowAction, type Column } from '@/components/ui/data-table';
import { FormDrawer, enumOpts, type FieldDef } from '@/components/ui/form-builder';
import { MiniList, MiniListItem, PageHeader, StatGrid } from '@/components/ui/layout';
import { Drawer, useFeedback, useRun } from '@/components/ui/overlay';
import { Button, DetailList, Field, KpiCard, Panel, SectionTitle, Select, StatusBadge } from '@/components/ui/primitives';
import { deleteEquipment, saveEquipment, type EquipmentInput } from '@/data/actions';
import { formatDate, formatNumber } from '@/data/format';
import { byId, can, customerName, inScope, isOpenWorkOrder, siteName } from '@/data/selectors';
import type { Database, Equipment } from '@/data/types';
import { useNow } from '@/hooks/use-now';
import { useDb, usePanelParams } from '@/hooks/use-workspace';
import { ActivityFeed, InsightPanel, RecordLink, SiteCell, siteOptions } from '../shared';

const DAY = 86_400_000;
const statuses: Equipment['status'][] = ['Operational', 'Under Repair', 'Awaiting Parts', 'Out of Service', 'Decommissioned'];
const criticalities: Equipment['criticality'][] = ['Critical', 'High', 'Medium', 'Low'];

function EquipmentForm({ db, record, onClose }: { db: Database; record?: Equipment; onClose: () => void }) {
  const run = useRun();
  const initial: EquipmentInput = record
    ? {
        tag: record.tag,
        name: record.name,
        category: record.category,
        make: record.make,
        model: record.model,
        serialNumber: record.serialNumber,
        siteId: record.siteId,
        status: record.status,
        criticality: record.criticality,
        operatingHours: record.operatingHours,
        lastServiceAt: record.lastServiceAt,
        nextServiceAt: record.nextServiceAt,
      }
    : { tag: '', name: '', category: '', make: '', model: '', serialNumber: '', siteId: '', status: 'Operational', criticality: 'Medium', operatingHours: 0 };
  const fields: FieldDef<EquipmentInput>[] = [
    { name: 'tag', label: 'Asset tag', required: true },
    { name: 'name', label: 'Name', required: true },
    { name: 'category', label: 'Category', required: true, placeholder: 'e.g. Conveyor, Pump' },
    { name: 'siteId', label: 'Site', type: 'select', required: true, options: siteOptions(db) },
    { name: 'make', label: 'Make', required: true },
    { name: 'model', label: 'Model', required: true },
    { name: 'serialNumber', label: 'Serial number' },
    { name: 'operatingHours', label: 'Operating hours', type: 'number', min: 0 },
    { name: 'status', label: 'Status', type: 'select', required: true, options: enumOpts(statuses) },
    { name: 'criticality', label: 'Criticality', type: 'select', required: true, options: enumOpts(criticalities) },
    { name: 'lastServiceAt', label: 'Last service', type: 'date' },
    { name: 'nextServiceAt', label: 'Next service due', type: 'date' },
  ];
  return (
    <FormDrawer
      open
      onClose={onClose}
      eyebrow="Customer equipment"
      title={record ? `Edit ${record.tag}` : 'Register equipment'}
      initial={initial}
      fields={fields}
      submitLabel={record ? 'Save changes' : 'Register'}
      onSubmit={(v) => Boolean(run(() => saveEquipment({ ...v, operatingHours: v.operatingHours ?? 0 }, record?.id), record ? 'Equipment updated' : (e) => `${e.tag} registered`))}
    />
  );
}

function EquipmentDrawer({ db, eq, onClose, onEdit }: { db: Database; eq: Equipment; onClose: () => void; onEdit: () => void }) {
  const run = useRun();
  const router = useRouter();
  const { confirm } = useFeedback();
  const manage = can(db, 'resources.manage');
  const history = db.workOrders.filter((w) => w.equipmentId === eq.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const requests = db.requests.filter((r) => r.equipmentId === eq.id && !r.workOrderId);
  return (
    <Drawer
      open
      onClose={onClose}
      width="lg"
      eyebrow={`Equipment · ${eq.category}`}
      title={`${eq.tag} · ${eq.name}`}
      subtitle={
        <span className="flex gap-2">
          <StatusBadge status={eq.status} />
          <StatusBadge status={eq.criticality} />
        </span>
      }
      footer={
        <>
          {manage ? (
            <Button
              variant="danger"
              icon={Trash2}
              className="mr-auto"
              onClick={async () => {
                if (await confirm({ title: `Delete ${eq.tag}?`, message: 'Equipment with service history cannot be deleted — mark it Decommissioned instead.', confirmLabel: 'Delete', tone: 'danger' })) {
                  if (run(() => deleteEquipment(eq.id), `${eq.tag} deleted`) !== undefined) onClose();
                }
              }}
            >
              Delete
            </Button>
          ) : null}
          {manage ? (
            <Button icon={Pencil} onClick={onEdit}>
              Edit
            </Button>
          ) : null}
          {can(db, 'requests.manage') ? (
            <Button variant="primary" icon={FileText} onClick={() => router.push(`/service-requests?new=1&equipment=${eq.id}`)}>
              Raise service request
            </Button>
          ) : null}
        </>
      }
    >
      <DetailList
        items={[
          ['Customer', <RecordLink key="c" href={`/customers?open=${eq.customerId}`}>{customerName(db, eq.customerId)}</RecordLink>],
          ['Site', siteName(db, eq.siteId)],
          ['Make / model', `${eq.make} ${eq.model}`],
          ['Serial number', eq.serialNumber],
          ['Operating hours', formatNumber(eq.operatingHours)],
          ['Last service', formatDate(eq.lastServiceAt)],
          ['Next service due', formatDate(eq.nextServiceAt)],
        ]}
      />
      {manage ? (
        <Field label="Status" htmlFor="eq-status" className="mt-5 max-w-xs">
          <Select id="eq-status" value={eq.status} onChange={(e) => run(() => saveEquipment({ ...eq, status: e.target.value as Equipment['status'] }, eq.id), 'Status updated')}>
            {statuses.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </Select>
        </Field>
      ) : null}
      <SectionTitle>Repair & service history ({history.length})</SectionTitle>
      {history.length === 0 ? <p className="text-sm text-text-muted">No work orders recorded for this equipment.</p> : null}
      <ul className="space-y-2">
        {history.map((w) => (
          <li key={w.id}>
            <button type="button" onClick={() => router.push(`/work-orders?open=${w.id}`)} className="flex w-full items-center justify-between gap-3 rounded-lg border border-border px-3 py-2.5 text-left text-sm hover:bg-mineral-50">
              <span className="min-w-0">
                <span className="font-medium">{w.ref}</span> – {w.title}
                <span className="block text-xs text-text-muted">
                  {w.serviceType} · {formatDate(w.completedAt ?? w.createdAt)}
                </span>
              </span>
              <StatusBadge status={w.status} />
            </button>
          </li>
        ))}
      </ul>
      {requests.length ? (
        <>
          <SectionTitle>Open requests without work orders</SectionTitle>
          <ul className="space-y-1 text-sm">
            {requests.map((r) => (
              <li key={r.id}>
                <RecordLink href={`/service-requests?open=${r.id}`}>{r.ref}</RecordLink> – {r.title} <StatusBadge status={r.status} />
              </li>
            ))}
          </ul>
        </>
      ) : null}
      <SectionTitle>Activity</SectionTitle>
      <ActivityFeed db={db} entityId={eq.id} />
    </Drawer>
  );
}

export function EquipmentPage() {
  const db = useDb();
  const now = useNow();
  const panel = usePanelParams();
  const rows = useMemo(() => db.equipment.filter((e) => inScope(db, e.siteId)), [db]);
  const selected = byId(db.equipment, panel.openId ?? undefined);
  const editing = panel.tab === 'edit' && selected;
  const active = rows.filter((e) => e.status !== 'Decommissioned');
  const dueSoon = active.filter((e) => e.nextServiceAt && new Date(e.nextServiceAt).getTime() - now.getTime() < 14 * DAY).sort((a, b) => a.nextServiceAt!.localeCompare(b.nextServiceAt!));
  const openWoCount = (id: string) => db.workOrders.filter((w) => w.equipmentId === id && isOpenWorkOrder(w)).length;
  const repairCounts = active
    .map((e) => ({ label: `${e.tag}`, sublabel: e.name, value: db.workOrders.filter((w) => w.equipmentId === e.id && w.status !== 'Cancelled').length }))
    .filter((x) => x.value > 0)
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);
  const criticalDown = active.filter((e) => e.criticality === 'Critical' && e.status !== 'Operational');

  const columns: Column<Equipment>[] = [
    { key: 'tag', header: 'Tag', sortValue: (e) => e.tag, cell: (e) => <span className="font-medium text-charcoal-900">{e.tag}</span> },
    { key: 'name', header: 'Equipment', sortValue: (e) => e.name, cell: (e) => <div><p>{e.name}</p><p className="text-xs text-text-muted">{e.make} {e.model}</p></div> },
    { key: 'site', header: 'Site / Customer', sortValue: (e) => siteName(db, e.siteId), cell: (e) => <SiteCell db={db} siteId={e.siteId} /> },
    { key: 'category', header: 'Category', sortValue: (e) => e.category, cell: (e) => e.category },
    { key: 'criticality', header: 'Criticality', sortValue: (e) => criticalities.indexOf(e.criticality), csv: (e) => e.criticality, cell: (e) => <StatusBadge status={e.criticality} /> },
    { key: 'status', header: 'Status', sortValue: (e) => e.status, cell: (e) => <StatusBadge status={e.status} /> },
    { key: 'next', header: 'Next Service', sortValue: (e) => e.nextServiceAt ?? '9999', csv: (e) => e.nextServiceAt ?? '', cell: (e) => <span className={e.nextServiceAt && new Date(e.nextServiceAt) < now ? 'text-red-700' : ''}>{formatDate(e.nextServiceAt)}</span> },
    { key: 'open', header: 'Open Work', sortValue: (e) => openWoCount(e.id), cell: (e) => openWoCount(e.id) || '—' },
    { key: 'action', header: 'Action', cell: (e) => <RowAction label="View" onClick={() => panel.open(e.id)} /> },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        section="Operations"
        title="Equipment & Repairs"
        description="Track customer equipment, repair history and planned maintenance across every site you service."
        actions={
          can(db, 'resources.manage') ? (
            <Button variant="primary" icon={Plus} onClick={panel.create}>
              Register equipment
            </Button>
          ) : null
        }
      />
      <StatGrid>
        <KpiCard icon={Cog} label="Equipment Registered" value={active.length} />
        <KpiCard icon={CircleCheck} label="Operational" value={active.filter((e) => e.status === 'Operational').length} />
        <KpiCard icon={Wrench} label="Under Repair" value={active.filter((e) => e.status === 'Under Repair').length} />
        <KpiCard icon={Hourglass} label="Awaiting Parts" value={active.filter((e) => e.status === 'Awaiting Parts').length} />
        <KpiCard icon={OctagonX} label="Out of Service" value={active.filter((e) => e.status === 'Out of Service').length} tone="danger" />
        <KpiCard icon={CalendarClock} label="Service Due (14 days)" value={dueSoon.length} />
      </StatGrid>
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_22.5rem]">
        <Panel title="Equipment Register">
          <DataTable
            rows={rows}
            columns={columns}
            searchText={(e) => `${e.tag} ${e.name} ${e.make} ${e.model} ${e.serialNumber} ${siteName(db, e.siteId)} ${customerName(db, e.customerId)}`}
            searchPlaceholder="Search by tag, equipment, make, serial or site…"
            filters={[
              { id: 'crit', label: 'All criticality', options: enumOpts(criticalities), predicate: (e, v) => e.criticality === v },
              { id: 'cat', label: 'All categories', options: enumOpts(Array.from(new Set(rows.map((e) => e.category))).sort()), predicate: (e, v) => e.category === v },
            ]}
            tabs={[{ id: 'all', label: 'All', filter: (e) => e.status !== 'Decommissioned' }, ...statuses.map((s) => ({ id: s, label: s, filter: (e: Equipment) => e.status === s }))]}
            onRowClick={(e) => panel.open(e.id)}
            exportName="equipment"
            emptyTitle="No equipment registered"
            emptyMessage="Register the customer equipment you service to track its repair history."
          />
        </Panel>
        <div className="space-y-5">
          <Panel title="Fleet Status">
            <Donut
              segments={statuses.slice(0, 4).map((s) => ({ label: s, value: active.filter((e) => e.status === s).length }))}
              centerValue={active.length ? `${Math.round((active.filter((e) => e.status === 'Operational').length / active.length) * 100)}%` : '—'}
              centerLabel="Operational"
              size={132}
            />
          </Panel>
          <Panel title="Upcoming Services">
            {dueSoon.length === 0 ? <p className="text-sm text-text-muted">No services due in the next 14 days.</p> : null}
            <MiniList>
              {dueSoon.slice(0, 4).map((e) => (
                <MiniListItem key={e.id} icon={CalendarClock} title={`${e.tag} – ${e.name}`} subtitle={siteName(db, e.siteId)} meta={<span className={new Date(e.nextServiceAt!) < now ? 'text-xs text-red-700' : 'text-xs'}>{formatDate(e.nextServiceAt)}</span>} onClick={() => panel.open(e.id)} />
              ))}
            </MiniList>
          </Panel>
          <Panel title="Most Repaired">
            <HBarList items={repairCounts} />
          </Panel>
          <InsightPanel
            message={criticalDown.length ? `${criticalDown.length} critical asset${criticalDown.length === 1 ? ' is' : 's are'} not operational: ${criticalDown.map((e) => e.tag).join(', ')}. Confirm each has an open work order and parts on hand.` : 'All critical equipment is operational.'}
            action={criticalDown[0] ? { label: `Open ${criticalDown[0].tag}`, href: `/equipment-repairs?open=${criticalDown[0].id}` } : undefined}
          />
        </div>
      </div>
      {panel.isNew ? <EquipmentForm db={db} onClose={panel.close} /> : null}
      {editing ? <EquipmentForm key={selected.id} db={db} record={selected} onClose={() => panel.setTab()} /> : null}
      {selected && !editing ? <EquipmentDrawer key={selected.id} db={db} eq={selected} onClose={panel.close} onEdit={() => panel.setTab('edit')} /> : null}
    </div>
  );
}
