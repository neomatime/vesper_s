'use client';

import { Building2, CircleDollarSign, ClipboardList, FileCheck, MapPin, Pencil, Plus, Trash2, UserPlus } from 'lucide-react';
import { useMemo, useState } from 'react';
import { HBarList } from '@/components/ui/charts';
import { DataTable, RowAction, type Column } from '@/components/ui/data-table';
import { FormDrawer, enumOpts, type FieldDef } from '@/components/ui/form-builder';
import { PageHeader, StatGrid, Tabs } from '@/components/ui/layout';
import { Drawer, useFeedback, useRun } from '@/components/ui/overlay';
import { Button, DetailList, IconButton, KpiCard, Panel, SectionTitle, StatusBadge } from '@/components/ui/primitives';
import { deleteCustomer, deleteSite, saveCustomer, saveSite, type CustomerInput, type SiteInput } from '@/data/actions';
import { formatMoney, formatMoneyShort } from '@/data/format';
import { agreementState, byId, can, invoiceSummary, isOpenRequest, isOpenWorkOrder, lineTotals, scopedCustomerIds } from '@/data/selectors';
import type { Customer, Database, Site } from '@/data/types';
import { useNow } from '@/hooks/use-now';
import { useDb, usePanelParams } from '@/hooks/use-workspace';
import { ActivityFeed, RecordLink } from '../shared';

const statuses: Customer['status'][] = ['Active', 'Prospect', 'On hold', 'Inactive'];
const siteKinds: Site['kind'][] = ['Open pit', 'Underground', 'Processing plant', 'Workshop yard'];

function CustomerForm({ record, onClose }: { record?: Customer; onClose: () => void }) {
  const run = useRun();
  const initial: CustomerInput = record
    ? {
        code: record.code,
        name: record.name,
        group: record.group,
        commodity: record.commodity,
        status: record.status,
        contactName: record.contactName,
        contactEmail: record.contactEmail,
        contactPhone: record.contactPhone,
        vatNumber: record.vatNumber,
        billingAddress: record.billingAddress,
        paymentTermsDays: record.paymentTermsDays,
        notes: record.notes,
      }
    : { code: '', name: '', group: '', commodity: '', status: 'Active', contactName: '', contactEmail: '', contactPhone: '', vatNumber: '', billingAddress: '', paymentTermsDays: 30, notes: '' };
  const fields: FieldDef<CustomerInput>[] = [
    { name: 'name', label: 'Customer name', required: true, wide: true },
    { name: 'code', label: 'Short code', required: true, hint: 'Used on references, e.g. KGR.', validate: (v) => (typeof v === 'string' && v && !/^[A-Z0-9]{2,6}$/.test(v) ? 'Use 2–6 capital letters or digits.' : undefined) },
    { name: 'status', label: 'Status', type: 'select', required: true, options: enumOpts(statuses) },
    { name: 'group', label: 'Group / parent company' },
    { name: 'commodity', label: 'Commodity', required: true },
    { name: 'contactName', label: 'Primary contact', required: true },
    { name: 'contactEmail', label: 'Contact email', type: 'email', required: true },
    { name: 'contactPhone', label: 'Contact phone', type: 'tel' },
    { name: 'vatNumber', label: 'VAT number' },
    { name: 'paymentTermsDays', label: 'Payment terms (days)', type: 'number', min: 0, max: 120, required: true },
    { name: 'billingAddress', label: 'Billing address', type: 'textarea', wide: true },
    { name: 'notes', label: 'Notes', type: 'textarea', wide: true },
  ];
  return (
    <FormDrawer
      open
      onClose={onClose}
      eyebrow="Customer"
      title={record ? `Edit ${record.name}` : 'Add customer'}
      initial={initial}
      fields={fields}
      submitLabel={record ? 'Save changes' : 'Add customer'}
      onSubmit={(v) => Boolean(run(() => saveCustomer({ ...v, code: v.code.toUpperCase() }, record?.id), record ? 'Customer updated' : (c) => `${c.name} added`))}
    />
  );
}

function SiteForm({ customerId, record, onClose }: { customerId: string; record?: Site; onClose: () => void }) {
  const run = useRun();
  const initial: SiteInput = record ? { code: record.code, name: record.name, customerId, region: record.region, kind: record.kind, mapX: record.mapX, mapY: record.mapY, active: record.active } : { code: '', name: '', customerId, region: '', kind: 'Open pit', mapX: 50, mapY: 50, active: true };
  const fields: FieldDef<SiteInput>[] = [
    { name: 'name', label: 'Site name', required: true, wide: true },
    { name: 'code', label: 'Site code', required: true },
    { name: 'kind', label: 'Type', type: 'select', required: true, options: enumOpts(siteKinds) },
    { name: 'region', label: 'Region / province', required: true },
    { name: 'active', label: 'Status', type: 'checkbox', placeholder: 'Active site' },
  ];
  return (
    <FormDrawer
      open
      onClose={onClose}
      eyebrow="Customer site"
      title={record ? `Edit ${record.name}` : 'Add site'}
      initial={initial}
      fields={fields}
      submitLabel={record ? 'Save site' : 'Add site'}
      onSubmit={(v) => Boolean(run(() => saveSite(v, record?.id), record ? 'Site updated' : (s) => `${s.name} added`))}
    />
  );
}

type TabId = 'overview' | 'sites' | 'work' | 'activity';

function CustomerDrawer({ db, c, onClose, onEdit }: { db: Database; c: Customer; onClose: () => void; onEdit: () => void }) {
  const run = useRun();
  const now = useNow();
  const { confirm } = useFeedback();
  const [tab, setTab] = useState<TabId>('overview');
  const [siteForm, setSiteForm] = useState<{ record?: Site } | null>(null);
  const sites = db.sites.filter((s) => s.customerId === c.id);
  const requests = db.requests.filter((r) => r.customerId === c.id);
  const wos = db.workOrders.filter((w) => w.customerId === c.id);
  const quotes = db.quotations.filter((q) => q.customerId === c.id);
  const invoices = db.invoices.filter((i) => i.customerId === c.id);
  const agreements = db.agreements.filter((a) => a.customerId === c.id);
  const balance = invoices.filter((i) => i.status === 'Issued').reduce((s, i) => s + invoiceSummary(db, i, now).balance, 0);
  const manageSites = can(db, 'settings.manage');
  return (
    <>
      <Drawer
        open
        width="lg"
        onClose={onClose}
        eyebrow={`Customer · ${c.commodity}`}
        title={c.name}
        subtitle={
          <span className="flex items-center gap-2">
            <StatusBadge status={c.status} /> <span>{c.code}</span>
          </span>
        }
        headerExtra={
          <Tabs<TabId>
            value={tab}
            onChange={setTab}
            tabs={[
              { id: 'overview', label: 'Overview' },
              { id: 'sites', label: 'Sites', count: sites.length },
              { id: 'work', label: 'Work & commercial', count: requests.length + wos.length + quotes.length + invoices.length },
              { id: 'activity', label: 'Activity' },
            ]}
          />
        }
        footer={
          can(db, 'commercial.manage') ? (
            <>
              <Button
                variant="danger"
                icon={Trash2}
                className="mr-auto"
                onClick={async () => {
                  if (await confirm({ title: `Delete ${c.name}?`, message: 'Customers with requests, work, quotations, agreements or invoices cannot be deleted — set them to Inactive instead.', confirmLabel: 'Delete', tone: 'danger' })) {
                    if (run(() => deleteCustomer(c.id), `${c.name} deleted`) !== undefined) onClose();
                  }
                }}
              >
                Delete
              </Button>
              <Button icon={Pencil} onClick={onEdit}>
                Edit customer
              </Button>
            </>
          ) : null
        }
      >
        {tab === 'overview' ? (
          <>
            <DetailList
              items={[
                ['Group', c.group],
                ['Primary contact', c.contactName],
                ['Email', c.contactEmail ? <a className="text-brand-800 hover:underline" href={`mailto:${c.contactEmail}`}>{c.contactEmail}</a> : '—'],
                ['Phone', c.contactPhone],
                ['VAT number', c.vatNumber],
                ['Payment terms', `${c.paymentTermsDays} days`],
                ['Outstanding balance', formatMoney(balance)],
                ['Agreements', agreements.length ? agreements.map((a) => `${a.ref} (${agreementState(a, now)})`).join(', ') : 'None'],
              ]}
            />
            {c.billingAddress ? (
              <>
                <SectionTitle>Billing address</SectionTitle>
                <p className="whitespace-pre-line text-sm">{c.billingAddress}</p>
              </>
            ) : null}
            {c.notes ? (
              <>
                <SectionTitle>Notes</SectionTitle>
                <p className="whitespace-pre-line text-sm">{c.notes}</p>
              </>
            ) : null}
          </>
        ) : null}
        {tab === 'sites' ? (
          <>
            <SectionTitle actions={manageSites ? <Button size="sm" icon={Plus} onClick={() => setSiteForm({})}>Add site</Button> : null}>Sites</SectionTitle>
            {sites.length === 0 ? <p className="text-sm text-text-muted">No sites yet.</p> : null}
            <ul className="divide-y divide-border rounded-xl border border-border">
              {sites.map((s) => (
                <li key={s.id} className="flex items-center justify-between gap-3 px-3.5 py-3">
                  <span className="flex min-w-0 items-start gap-2.5">
                    <MapPin aria-hidden size={16} className="mt-0.5 text-brand-700" />
                    <span>
                      <span className="block text-sm font-medium">{s.name}</span>
                      <span className="block text-xs text-text-muted">
                        {s.code} · {s.kind} · {s.region}
                      </span>
                    </span>
                  </span>
                  <span className="flex items-center gap-1">
                    <StatusBadge status={s.active ? 'Active' : 'Inactive'} />
                    {manageSites ? (
                      <>
                        <IconButton icon={Pencil} label={`Edit ${s.name}`} size="sm" onClick={() => setSiteForm({ record: s })} />
                        <IconButton
                          icon={Trash2}
                          label={`Delete ${s.name}`}
                          size="sm"
                          onClick={async () => {
                            if (await confirm({ title: `Delete ${s.name}?`, message: 'Sites with requests, work or equipment cannot be deleted — deactivate them instead.', confirmLabel: 'Delete', tone: 'danger' })) run(() => deleteSite(s.id), `${s.name} deleted`);
                          }}
                        />
                      </>
                    ) : null}
                  </span>
                </li>
              ))}
            </ul>
            {!manageSites ? <p className="mt-2 text-xs text-text-muted">Only owners and administrators can add or change sites.</p> : null}
          </>
        ) : null}
        {tab === 'work' ? (
          <div className="space-y-5">
            {[
              { title: 'Service requests', items: requests.map((r) => ({ id: r.id, href: `/service-requests?open=${r.id}`, label: `${r.ref} – ${r.title}`, status: r.status })) },
              { title: 'Work orders', items: wos.map((w) => ({ id: w.id, href: `/work-orders?open=${w.id}`, label: `${w.ref} – ${w.title}`, status: w.status })) },
              { title: 'Quotations', items: quotes.map((q) => ({ id: q.id, href: `/quotations?open=${q.id}`, label: `${q.ref} – ${formatMoney(lineTotals(q.lines, db.organisation.vatRate).total)}`, status: q.status })) },
              { title: 'Invoices', items: invoices.map((i) => ({ id: i.id, href: `/invoices-payments?open=${i.id}`, label: `${i.ref ?? 'Draft'} – ${formatMoney(invoiceSummary(db, i, now).total)}`, status: invoiceSummary(db, i, now).status })) },
            ].map((group) => (
              <div key={group.title}>
                <SectionTitle>
                  {group.title} ({group.items.length})
                </SectionTitle>
                {group.items.length === 0 ? <p className="text-sm text-text-muted">None.</p> : null}
                <ul className="space-y-1.5 text-sm">
                  {group.items.map((it) => (
                    <li key={it.id} className="flex items-center justify-between gap-2">
                      <RecordLink href={it.href}>{it.label}</RecordLink>
                      <StatusBadge status={it.status} />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        ) : null}
        {tab === 'activity' ? <ActivityFeed db={db} entityId={c.id} /> : null}
      </Drawer>
      {siteForm ? <SiteForm customerId={c.id} record={siteForm.record} onClose={() => setSiteForm(null)} /> : null}
    </>
  );
}

export function CustomersPage() {
  const db = useDb();
  const now = useNow();
  const panel = usePanelParams();
  const scope = scopedCustomerIds(db);
  const rows = useMemo(() => db.customers.filter((c) => !scope || scope.has(c.id)), [db, scope]);
  const selected = byId(db.customers, panel.openId ?? undefined);
  const editing = panel.tab === 'edit' && selected;
  const balanceOf = (id: string) => db.invoices.filter((i) => i.customerId === id && i.status === 'Issued').reduce((s, i) => s + invoiceSummary(db, i, now).balance, 0);
  const openWork = (id: string) => db.workOrders.filter((w) => w.customerId === id && isOpenWorkOrder(w)).length + db.requests.filter((r) => r.customerId === id && isOpenRequest(r) && !r.workOrderId).length;
  const revenue = (id: string) => db.invoices.filter((i) => i.customerId === id && i.status === 'Issued').reduce((s, i) => s + lineTotals(i.lines, i.vatRate).subtotal, 0);

  const columns: Column<Customer>[] = [
    { key: 'code', header: 'Code', sortValue: (c) => c.code, cell: (c) => <span className="font-medium text-charcoal-900">{c.code}</span> },
    { key: 'name', header: 'Customer', sortValue: (c) => c.name, cell: (c) => <div><p className="font-medium">{c.name}</p><p className="text-xs text-text-muted">{c.group}</p></div> },
    { key: 'commodity', header: 'Commodity', sortValue: (c) => c.commodity, cell: (c) => c.commodity },
    { key: 'sites', header: 'Sites', sortValue: (c) => db.sites.filter((s) => s.customerId === c.id).length, cell: (c) => db.sites.filter((s) => s.customerId === c.id).length },
    { key: 'open', header: 'Open Work', sortValue: (c) => openWork(c.id), cell: (c) => openWork(c.id) || '—' },
    { key: 'agreement', header: 'Agreement', sortValue: (c) => db.agreements.filter((a) => a.customerId === c.id && ['Active', 'Expiring'].includes(agreementState(a, now))).length, cell: (c) => { const a = db.agreements.find((x) => x.customerId === c.id && ['Active', 'Expiring'].includes(agreementState(x, now))); return a ? <RecordLink href={`/service-agreements?open=${a.id}`}>{a.ref}</RecordLink> : <span className="text-charcoal-400">None</span>; } },
    { key: 'balance', header: 'Outstanding', sortValue: (c) => balanceOf(c.id), cell: (c) => <span className="tabular-nums">{formatMoney(balanceOf(c.id))}</span> },
    { key: 'status', header: 'Status', sortValue: (c) => c.status, cell: (c) => <StatusBadge status={c.status} /> },
    { key: 'action', header: 'Action', cell: (c) => <RowAction label="View" onClick={() => panel.open(c.id)} /> },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        section="Business"
        title="Customers"
        description="The mining companies you serve, their sites, contacts and commercial relationship with you."
        actions={
          can(db, 'commercial.manage') ? (
            <Button variant="primary" icon={UserPlus} onClick={panel.create}>
              Add customer
            </Button>
          ) : null
        }
      />
      <StatGrid>
        <KpiCard icon={Building2} label="Active Customers" value={rows.filter((c) => c.status === 'Active').length} />
        <KpiCard icon={UserPlus} label="Prospects" value={rows.filter((c) => c.status === 'Prospect').length} />
        <KpiCard icon={MapPin} label="Sites Serviced" value={db.sites.filter((s) => s.active && (!scope || scope.has(s.customerId))).length} />
        <KpiCard icon={ClipboardList} label="Open Work" value={rows.reduce((s, c) => s + openWork(c.id), 0)} hint="Requests and work orders" />
        <KpiCard icon={CircleDollarSign} label="Outstanding" value={formatMoneyShort(rows.reduce((s, c) => s + balanceOf(c.id), 0))} />
        <KpiCard icon={FileCheck} label="Under Agreement" value={rows.filter((c) => db.agreements.some((a) => a.customerId === c.id && ['Active', 'Expiring'].includes(agreementState(a, now)))).length} />
      </StatGrid>
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_22.5rem]">
        <Panel title="Customer Directory">
          <DataTable
            rows={rows}
            columns={columns}
            searchText={(c) => `${c.code} ${c.name} ${c.group} ${c.commodity} ${c.contactName} ${db.sites.filter((s) => s.customerId === c.id).map((s) => s.name).join(' ')}`}
            searchPlaceholder="Search by customer, code, contact or site…"
            tabs={[{ id: 'all', label: 'All', filter: () => true }, ...statuses.map((s) => ({ id: s, label: s, filter: (c: Customer) => c.status === s }))]}
            onRowClick={(c) => panel.open(c.id)}
            exportName="customers"
            emptyTitle="No customers yet"
            emptyMessage="Add the mining companies you provide services to."
          />
        </Panel>
        <div className="space-y-5">
          <Panel title="Invoiced Revenue by Customer" description="Issued invoices, excl. VAT">
            <HBarList items={rows.map((c) => ({ label: c.name, value: revenue(c.id) })).filter((x) => x.value > 0).sort((a, b) => b.value - a.value)} format={formatMoneyShort} />
          </Panel>
          <Panel title="Open Work by Customer">
            <HBarList items={rows.map((c) => ({ label: c.name, value: openWork(c.id) })).filter((x) => x.value > 0).sort((a, b) => b.value - a.value)} />
          </Panel>
        </div>
      </div>
      {panel.isNew ? <CustomerForm onClose={panel.close} /> : null}
      {editing ? <CustomerForm key={selected.id} record={selected} onClose={() => panel.setTab()} /> : null}
      {selected && !editing ? <CustomerDrawer key={selected.id} db={db} c={selected} onClose={panel.close} onEdit={() => panel.setTab('edit')} /> : null}
    </div>
  );
}
