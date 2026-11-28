'use client';

import { CircleCheck, Gauge, LayoutGrid, LogOut, Pencil, Plus, Trash2, Warehouse, Wrench } from 'lucide-react';
import { useState } from 'react';
import { HBarList } from '@/components/ui/charts';
import { DataTable, RowAction, type Column } from '@/components/ui/data-table';
import { FormDrawer, enumOpts, type FieldDef } from '@/components/ui/form-builder';
import { PageHeader, StatGrid } from '@/components/ui/layout';
import { Drawer, useFeedback, useRun } from '@/components/ui/overlay';
import { Badge, Button, DetailList, Field, IconButton, KpiCard, Panel, ProgressBar, SectionTitle, Select, StatusBadge } from '@/components/ui/primitives';
import { assignToWorkshop, deleteWorkshop, saveWorkshop, type WorkshopInput } from '@/data/actions';
import { byId, can, isOpenWorkOrder, siteName, withinDays } from '@/data/selectors';
import type { Database, Workshop } from '@/data/types';
import { useNow } from '@/hooks/use-now';
import { useDb, usePanelParams } from '@/hooks/use-workspace';
import { ActivityFeed, InsightPanel, RecordLink } from '../shared';

const statuses: Workshop['status'][] = ['Operational', 'Limited', 'Closed'];

function WorkshopForm({ record, onClose }: { record?: Workshop; onClose: () => void }) {
  const run = useRun();
  const initial: WorkshopInput = record
    ? { code: record.code, name: record.name, location: record.location, bays: record.bays, manager: record.manager, status: record.status, capabilities: record.capabilities }
    : { code: '', name: '', location: '', bays: 2, manager: '', status: 'Operational', capabilities: [] };
  const fields: FieldDef<WorkshopInput>[] = [
    { name: 'name', label: 'Workshop name', required: true, wide: true },
    { name: 'code', label: 'Code', required: true },
    { name: 'status', label: 'Status', type: 'select', required: true, options: enumOpts(statuses) },
    { name: 'location', label: 'Location', required: true },
    { name: 'manager', label: 'Workshop manager', required: true },
    { name: 'bays', label: 'Repair bays', type: 'number', min: 1, max: 50, required: true },
    { name: 'capabilities', label: 'Capabilities', type: 'tags', wide: true, hint: 'Separate with commas.' },
  ];
  return (
    <FormDrawer
      open
      onClose={onClose}
      eyebrow="Workshop"
      title={record ? `Edit ${record.name}` : 'Add workshop'}
      initial={initial}
      fields={fields}
      submitLabel={record ? 'Save changes' : 'Add workshop'}
      onSubmit={(v) => Boolean(run(() => saveWorkshop({ ...v, capabilities: (v.capabilities ?? []).map((c) => c.trim()).filter(Boolean) }, record?.id), record ? 'Workshop updated' : (w) => `${w.name} added`))}
    />
  );
}

function WorkshopDrawer({ db, ws, onClose, onEdit }: { db: Database; ws: Workshop; onClose: () => void; onEdit: () => void }) {
  const run = useRun();
  const { confirm } = useFeedback();
  const [booking, setBooking] = useState('');
  const jobs = db.workOrders.filter((w) => w.workshopId === ws.id && isOpenWorkOrder(w));
  const bookable = db.workOrders.filter((w) => isOpenWorkOrder(w) && w.workshopId !== ws.id);
  const canBook = can(db, 'workorders.manage');
  return (
    <Drawer
      open
      onClose={onClose}
      eyebrow={`Workshop · ${ws.code}`}
      title={ws.name}
      subtitle={<StatusBadge status={ws.status} />}
      footer={
        can(db, 'resources.manage') ? (
          <>
            <Button
              variant="danger"
              icon={Trash2}
              className="mr-auto"
              onClick={async () => {
                if (await confirm({ title: `Delete ${ws.name}?`, message: 'Workshops with work orders cannot be deleted — set them to Closed instead.', confirmLabel: 'Delete', tone: 'danger' })) {
                  if (run(() => deleteWorkshop(ws.id), `${ws.name} deleted`) !== undefined) onClose();
                }
              }}
            >
              Delete
            </Button>
            <Button icon={Pencil} onClick={onEdit}>
              Edit
            </Button>
          </>
        ) : null
      }
    >
      <DetailList
        items={[
          ['Location', ws.location],
          ['Manager', ws.manager],
          ['Bays', ws.bays],
          ['Jobs in workshop', `${jobs.length} of ${ws.bays} bays`],
        ]}
      />
      <div className="mt-4">
        <ProgressBar value={(jobs.length / ws.bays) * 100} tone={jobs.length >= ws.bays ? 'danger' : jobs.length / ws.bays > 0.75 ? 'warning' : 'brand'} />
      </div>
      <SectionTitle>Capabilities</SectionTitle>
      <div className="flex flex-wrap gap-1.5">
        {ws.capabilities.map((c) => (
          <Badge key={c}>{c}</Badge>
        ))}
      </div>
      <SectionTitle>Jobs in workshop ({jobs.length})</SectionTitle>
      {jobs.length === 0 ? <p className="text-sm text-text-muted">No open jobs booked into this workshop.</p> : null}
      <ul className="divide-y divide-border rounded-xl border border-border">
        {jobs.map((w) => (
          <li key={w.id} className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-sm">
            <span className="min-w-0">
              <RecordLink href={`/work-orders?open=${w.id}`}>{`${w.ref} – ${w.title}`}</RecordLink>
              <span className="block text-xs text-text-muted">{siteName(db, w.siteId)}</span>
            </span>
            <span className="flex items-center gap-1">
              <StatusBadge status={w.status} />
              {canBook ? <IconButton icon={LogOut} size="sm" label={`Release ${w.ref}`} onClick={() => run(() => assignToWorkshop(w.id, undefined), `${w.ref} released`)} /> : null}
            </span>
          </li>
        ))}
      </ul>
      {canBook && ws.status !== 'Closed' ? (
        <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
          <Field label="Book a work order into this workshop" htmlFor="ws-book">
            <Select id="ws-book" value={booking} onChange={(e) => setBooking(e.target.value)}>
              <option value="">Select an open work order…</option>
              {bookable.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.ref} — {w.title}
                </option>
              ))}
            </Select>
          </Field>
          <Button
            variant="primary"
            disabled={!booking}
            onClick={() => {
              if (run(() => assignToWorkshop(booking, ws.id), 'Booked into workshop') !== undefined) setBooking('');
            }}
          >
            Book in
          </Button>
        </div>
      ) : null}
      <SectionTitle>Activity</SectionTitle>
      <ActivityFeed db={db} entityId={ws.id} />
    </Drawer>
  );
}

export function WorkshopsPage() {
  const db = useDb();
  const now = useNow();
  const panel = usePanelParams();
  const rows = db.workshops;
  const selected = byId(db.workshops, panel.openId ?? undefined);
  const editing = panel.tab === 'edit' && selected;
  const jobsIn = (id: string) => db.workOrders.filter((w) => w.workshopId === id && isOpenWorkOrder(w)).length;
  const open = rows.filter((w) => w.status !== 'Closed');
  const bays = open.reduce((s, w) => s + w.bays, 0);
  const used = open.reduce((s, w) => s + Math.min(w.bays, jobsIn(w.id)), 0);
  const completed30 = db.workOrders.filter((w) => w.workshopId && withinDays(w.completedAt, 30, now)).length;
  const busiest = [...open].sort((a, b) => jobsIn(b.id) / b.bays - jobsIn(a.id) / a.bays)[0];

  const columns: Column<Workshop>[] = [
    { key: 'code', header: 'Code', sortValue: (w) => w.code, cell: (w) => <span className="font-medium text-charcoal-900">{w.code}</span> },
    { key: 'name', header: 'Workshop', sortValue: (w) => w.name, cell: (w) => <div><p>{w.name}</p><p className="text-xs text-text-muted">{w.location}</p></div> },
    { key: 'manager', header: 'Manager', sortValue: (w) => w.manager, cell: (w) => w.manager },
    { key: 'bays', header: 'Bays', sortValue: (w) => w.bays, cell: (w) => w.bays },
    { key: 'jobs', header: 'Jobs In', sortValue: (w) => jobsIn(w.id), cell: (w) => jobsIn(w.id) },
    { key: 'util', header: 'Utilisation', sortValue: (w) => jobsIn(w.id) / w.bays, csv: (w) => `${Math.round((jobsIn(w.id) / w.bays) * 100)}%`, cell: (w) => <div className="w-28"><span className="text-xs">{Math.round((jobsIn(w.id) / w.bays) * 100)}%</span><ProgressBar value={(jobsIn(w.id) / w.bays) * 100} className="mt-1" /></div> },
    { key: 'caps', header: 'Capabilities', csv: (w) => w.capabilities.join('; '), cell: (w) => <span className="line-clamp-1 max-w-[12rem] text-charcoal-700">{w.capabilities.join(', ')}</span> },
    { key: 'status', header: 'Status', sortValue: (w) => w.status, cell: (w) => <StatusBadge status={w.status} /> },
    { key: 'action', header: 'Action', cell: (w) => <RowAction label="View" onClick={() => panel.open(w.id)} /> },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        section="Resources"
        title="Workshops"
        description="Workshop locations, repair bay capacity and the jobs booked into each workshop."
        actions={
          can(db, 'resources.manage') ? (
            <Button variant="primary" icon={Plus} onClick={panel.create}>
              Add workshop
            </Button>
          ) : null
        }
      />
      <StatGrid>
        <KpiCard icon={Warehouse} label="Workshops" value={rows.length} hint={`${open.length} open`} />
        <KpiCard icon={LayoutGrid} label="Repair Bays" value={bays} />
        <KpiCard icon={Wrench} label="Jobs in Workshops" value={db.workOrders.filter((w) => w.workshopId && isOpenWorkOrder(w)).length} />
        <KpiCard icon={Gauge} label="Bay Utilisation" value={`${bays ? Math.round((used / bays) * 100) : 0}%`} />
        <KpiCard icon={CircleCheck} label="Completed (30 days)" value={completed30} />
      </StatGrid>
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_22.5rem]">
        <Panel title="Workshop Register">
          <DataTable
            rows={rows}
            columns={columns}
            searchText={(w) => `${w.code} ${w.name} ${w.location} ${w.manager} ${w.capabilities.join(' ')}`}
            searchPlaceholder="Search by workshop, location, manager or capability…"
            tabs={[{ id: 'all', label: 'All', filter: () => true }, ...statuses.map((s) => ({ id: s, label: s, filter: (w: Workshop) => w.status === s }))]}
            onRowClick={(w) => panel.open(w.id)}
            exportName="workshops"
            emptyTitle="No workshops yet"
          />
        </Panel>
        <div className="space-y-5">
          <Panel title="Bay Utilisation">
            <HBarList items={open.map((w) => ({ label: w.name, value: Math.round((jobsIn(w.id) / w.bays) * 100), tone: jobsIn(w.id) >= w.bays ? ('danger' as const) : undefined }))} max={100} format={(v) => `${v}%`} />
          </Panel>
          <InsightPanel
            message={busiest && jobsIn(busiest.id) ? `${busiest.name} is the busiest workshop at ${Math.round((jobsIn(busiest.id) / busiest.bays) * 100)}% of its ${busiest.bays} bays.` : 'No jobs are currently booked into workshops.'}
            action={busiest ? { label: `Open ${busiest.name}`, href: `/workshops?open=${busiest.id}` } : undefined}
          />
        </div>
      </div>
      {panel.isNew ? <WorkshopForm onClose={panel.close} /> : null}
      {editing ? <WorkshopForm key={selected.id} record={selected} onClose={() => panel.setTab()} /> : null}
      {selected && !editing ? <WorkshopDrawer key={selected.id} db={db} ws={selected} onClose={panel.close} onEdit={() => panel.setTab('edit')} /> : null}
    </div>
  );
}
