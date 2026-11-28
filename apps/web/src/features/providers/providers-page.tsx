'use client';

import { BadgeCheck, CircleCheck, CirclePause, Handshake, Hourglass, Pencil, Plus, ShieldAlert, Star, Trash2, Wrench } from 'lucide-react';
import { DataTable, RowAction, type Column } from '@/components/ui/data-table';
import { FormDrawer, enumOpts, type FieldDef } from '@/components/ui/form-builder';
import { MiniList, MiniListItem, PageHeader, StatGrid } from '@/components/ui/layout';
import { Drawer, InlineNotice, useFeedback, useRun } from '@/components/ui/overlay';
import { Badge, Button, DetailList, KpiCard, Panel, SectionTitle, StatusBadge } from '@/components/ui/primitives';
import { deleteProvider, saveProvider, type ProviderInput } from '@/data/actions';
import { formatDate } from '@/data/format';
import { byId, can, isOpenWorkOrder } from '@/data/selectors';
import type { Database, ServiceProvider } from '@/data/types';
import { useNow } from '@/hooks/use-now';
import { useDb, usePanelParams } from '@/hooks/use-workspace';
import { ActivityFeed, RecordLink } from '../shared';

const DAY = 86_400_000;
const statuses: ServiceProvider['status'][] = ['Approved', 'Pending vetting', 'Suspended'];

function Rating({ value }: { value: number }) {
  if (!value) return <span className="text-xs text-text-muted">Not rated</span>;
  return (
    <span className="inline-flex items-center gap-1 text-sm" aria-label={`${value} out of 5`}>
      <Star aria-hidden size={14} className="fill-amber-400 text-amber-400" />
      {value.toFixed(1)}
    </span>
  );
}

function ProviderForm({ record, onClose }: { record?: ServiceProvider; onClose: () => void }) {
  const run = useRun();
  const initial: ProviderInput = record
    ? { name: record.name, specialty: record.specialty, contactName: record.contactName, email: record.email, phone: record.phone, status: record.status, rating: record.rating, bbbeeLevel: record.bbbeeLevel, insuranceExpiresAt: record.insuranceExpiresAt, rateNote: record.rateNote, regions: record.regions }
    : { name: '', specialty: '', contactName: '', email: '', phone: '', status: 'Pending vetting', rating: 0, bbbeeLevel: '', insuranceExpiresAt: '', rateNote: '', regions: [] };
  const fields: FieldDef<ProviderInput>[] = [
    { name: 'name', label: 'Company name', required: true, wide: true },
    { name: 'specialty', label: 'Specialty', required: true },
    { name: 'status', label: 'Status', type: 'select', required: true, options: enumOpts(statuses) },
    { name: 'contactName', label: 'Contact person', required: true },
    { name: 'email', label: 'Email', type: 'email', required: true },
    { name: 'phone', label: 'Phone', type: 'tel' },
    { name: 'bbbeeLevel', label: 'B-BBEE level' },
    { name: 'insuranceExpiresAt', label: 'Insurance expiry', type: 'date', required: true },
    { name: 'rating', label: 'Rating (0–5)', type: 'number', min: 0, max: 5, step: 0.1 },
    { name: 'rateNote', label: 'Rates', wide: true, placeholder: 'e.g. R28 500 per day' },
    { name: 'regions', label: 'Regions served', type: 'tags', wide: true, hint: 'Separate with commas.' },
  ];
  return (
    <FormDrawer
      open
      onClose={onClose}
      eyebrow="Service provider (subcontractor)"
      title={record ? `Edit ${record.name}` : 'Add service provider'}
      initial={initial}
      fields={fields}
      submitLabel={record ? 'Save changes' : 'Add provider'}
      onSubmit={(v) => Boolean(run(() => saveProvider({ ...v, rating: v.rating ?? 0, regions: (v.regions ?? []).map((r) => r.trim()).filter(Boolean) }, record?.id), record ? 'Provider updated' : (p) => `${p.name} added`))}
    />
  );
}

function ProviderDrawer({ db, p, onClose, onEdit }: { db: Database; p: ServiceProvider; onClose: () => void; onEdit: () => void }) {
  const run = useRun();
  const now = useNow();
  const { confirm } = useFeedback();
  const manage = can(db, 'resources.manage');
  const engagements = db.workOrders.filter((w) => w.providerId === p.id);
  const insuranceLapsed = new Date(p.insuranceExpiresAt) < now;
  const setStatus = (status: ServiceProvider['status']) => run(() => saveProvider({ ...p, status }, p.id), `${p.name}: ${status}`);
  return (
    <Drawer
      open
      onClose={onClose}
      eyebrow={`Service provider · ${p.specialty}`}
      title={p.name}
      subtitle={
        <span className="flex items-center gap-2">
          <StatusBadge status={p.status} />
          <Rating value={p.rating} />
        </span>
      }
      footer={
        manage ? (
          <>
            <Button
              variant="danger"
              icon={Trash2}
              className="mr-auto"
              onClick={async () => {
                if (await confirm({ title: `Delete ${p.name}?`, message: 'Providers linked to work orders cannot be deleted — suspend them instead.', confirmLabel: 'Delete', tone: 'danger' })) {
                  if (run(() => deleteProvider(p.id), `${p.name} deleted`) !== undefined) onClose();
                }
              }}
            >
              Delete
            </Button>
            {p.status === 'Approved' ? (
              <Button icon={CirclePause} onClick={() => setStatus('Suspended')}>
                Suspend
              </Button>
            ) : null}
            <Button icon={Pencil} onClick={onEdit}>
              Edit
            </Button>
            {p.status !== 'Approved' ? (
              <Button variant="primary" icon={BadgeCheck} disabled={insuranceLapsed} onClick={() => setStatus('Approved')}>
                Approve
              </Button>
            ) : null}
          </>
        ) : null
      }
    >
      {insuranceLapsed ? (
        <InlineNotice tone="danger" title="Insurance expired" className="mb-5">
          Cover lapsed on {formatDate(p.insuranceExpiresAt)}. Obtain a current certificate before approving or engaging this provider.
        </InlineNotice>
      ) : null}
      <DetailList
        items={[
          ['Contact', p.contactName],
          ['Email', p.email ? <a className="text-brand-800 hover:underline" href={`mailto:${p.email}`}>{p.email}</a> : '—'],
          ['Phone', p.phone],
          ['B-BBEE level', p.bbbeeLevel],
          ['Insurance expiry', formatDate(p.insuranceExpiresAt)],
          ['Rates', p.rateNote],
        ]}
      />
      <SectionTitle>Regions</SectionTitle>
      <div className="flex flex-wrap gap-1.5">{p.regions.length ? p.regions.map((r) => <Badge key={r}>{r}</Badge>) : <span className="text-sm text-text-muted">Not specified.</span>}</div>
      <SectionTitle>Engagements ({engagements.length})</SectionTitle>
      {engagements.length === 0 ? <p className="text-sm text-text-muted">Not yet engaged on a work order. Assign providers from a work order.</p> : null}
      <ul className="space-y-1.5 text-sm">
        {engagements.map((w) => (
          <li key={w.id} className="flex items-center justify-between gap-2">
            <RecordLink href={`/work-orders?open=${w.id}`}>{`${w.ref} – ${w.title}`}</RecordLink>
            <StatusBadge status={w.status} />
          </li>
        ))}
      </ul>
      <SectionTitle>Activity</SectionTitle>
      <ActivityFeed db={db} entityId={p.id} />
    </Drawer>
  );
}

export function ProvidersPage() {
  const db = useDb();
  const now = useNow();
  const panel = usePanelParams();
  const rows = db.providers;
  const selected = byId(db.providers, panel.openId ?? undefined);
  const editing = panel.tab === 'edit' && selected;
  const insuranceSoon = rows.filter((p) => new Date(p.insuranceExpiresAt).getTime() - now.getTime() < 60 * DAY).sort((a, b) => a.insuranceExpiresAt.localeCompare(b.insuranceExpiresAt));
  const rated = rows.filter((p) => p.rating > 0);

  const columns: Column<ServiceProvider>[] = [
    { key: 'name', header: 'Provider', sortValue: (p) => p.name, cell: (p) => <div><p className="font-medium text-charcoal-900">{p.name}</p><p className="text-xs text-text-muted">{p.specialty}</p></div> },
    { key: 'contact', header: 'Contact', sortValue: (p) => p.contactName, cell: (p) => <div><p>{p.contactName}</p><p className="text-xs text-text-muted">{p.phone}</p></div> },
    { key: 'regions', header: 'Regions', csv: (p) => p.regions.join('; '), cell: (p) => <span className="text-charcoal-700">{p.regions.join(', ')}</span> },
    { key: 'rating', header: 'Rating', sortValue: (p) => p.rating, cell: (p) => <Rating value={p.rating} /> },
    { key: 'bbbee', header: 'B-BBEE', sortValue: (p) => p.bbbeeLevel, cell: (p) => p.bbbeeLevel },
    { key: 'insurance', header: 'Insurance Expiry', sortValue: (p) => p.insuranceExpiresAt, csv: (p) => p.insuranceExpiresAt, cell: (p) => <span className={new Date(p.insuranceExpiresAt) < now ? 'text-red-700' : new Date(p.insuranceExpiresAt).getTime() - now.getTime() < 60 * DAY ? 'text-amber-700' : ''}>{formatDate(p.insuranceExpiresAt)}</span> },
    { key: 'active', header: 'Open Jobs', sortValue: (p) => db.workOrders.filter((w) => w.providerId === p.id && isOpenWorkOrder(w)).length, cell: (p) => db.workOrders.filter((w) => w.providerId === p.id && isOpenWorkOrder(w)).length || '—' },
    { key: 'status', header: 'Status', sortValue: (p) => p.status, cell: (p) => <StatusBadge status={p.status} /> },
    { key: 'action', header: 'Action', cell: (p) => <RowAction label={p.status === 'Pending vetting' ? 'Vet' : 'View'} variant={p.status === 'Pending vetting' ? 'primary' : 'outline'} onClick={() => panel.open(p.id)} /> },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        section="Resources"
        title="Service Providers"
        description="Subcontractors you engage to support your service work — vetting, insurance, rates and engagements."
        actions={
          can(db, 'resources.manage') ? (
            <Button variant="primary" icon={Plus} onClick={panel.create}>
              Add provider
            </Button>
          ) : null
        }
      />
      <StatGrid>
        <KpiCard icon={Handshake} label="Approved Providers" value={rows.filter((p) => p.status === 'Approved').length} />
        <KpiCard icon={Hourglass} label="Pending Vetting" value={rows.filter((p) => p.status === 'Pending vetting').length} />
        <KpiCard icon={CirclePause} label="Suspended" value={rows.filter((p) => p.status === 'Suspended').length} />
        <KpiCard icon={ShieldAlert} label="Insurance Expiring (60 days)" value={insuranceSoon.length} tone={insuranceSoon.length ? 'warning' : 'brand'} />
        <KpiCard icon={Wrench} label="Open Engagements" value={db.workOrders.filter((w) => w.providerId && isOpenWorkOrder(w)).length} />
        <KpiCard icon={Star} label="Average Rating" value={rated.length ? (rated.reduce((s, p) => s + p.rating, 0) / rated.length).toFixed(1) : '—'} />
      </StatGrid>
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_22.5rem]">
        <Panel title="Provider Register">
          <DataTable
            rows={rows}
            columns={columns}
            searchText={(p) => `${p.name} ${p.specialty} ${p.contactName} ${p.regions.join(' ')}`}
            searchPlaceholder="Search by provider, specialty, contact or region…"
            tabs={[{ id: 'all', label: 'All', filter: () => true }, ...statuses.map((s) => ({ id: s, label: s, filter: (p: ServiceProvider) => p.status === s }))]}
            onRowClick={(p) => panel.open(p.id)}
            exportName="service-providers"
            emptyTitle="No service providers yet"
          />
        </Panel>
        <div className="space-y-5">
          <Panel title="Insurance Watch">
            {insuranceSoon.length === 0 ? <p className="text-sm text-text-muted">All provider insurance is valid for 60+ days.</p> : null}
            <MiniList>
              {insuranceSoon.map((p) => (
                <MiniListItem key={p.id} icon={new Date(p.insuranceExpiresAt) < now ? ShieldAlert : CircleCheck} title={p.name} subtitle={p.specialty} meta={<Badge tone={new Date(p.insuranceExpiresAt) < now ? 'danger' : 'warning'}>{formatDate(p.insuranceExpiresAt)}</Badge>} onClick={() => panel.open(p.id)} />
              ))}
            </MiniList>
          </Panel>
        </div>
      </div>
      {panel.isNew ? <ProviderForm onClose={panel.close} /> : null}
      {editing ? <ProviderForm key={selected.id} record={selected} onClose={() => panel.setTab()} /> : null}
      {selected && !editing ? <ProviderDrawer key={selected.id} db={db} p={selected} onClose={panel.close} onEdit={() => panel.setTab('edit')} /> : null}
    </div>
  );
}
