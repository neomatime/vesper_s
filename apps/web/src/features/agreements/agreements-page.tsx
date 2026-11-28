'use client';

import { Ban, CalendarClock, CircleDollarSign, CirclePause, FileCheck, MapPin, Pencil, Play, Plus, RotateCcw, ShieldCheck, Trash2 } from 'lucide-react';
import { useMemo } from 'react';
import { Donut } from '@/components/ui/charts';
import { DataTable, RowAction, type Column } from '@/components/ui/data-table';
import { FormDrawer, enumOpts, opts, type FieldDef } from '@/components/ui/form-builder';
import { MiniList, MiniListItem, PageHeader, StatGrid } from '@/components/ui/layout';
import { Drawer, InlineNotice, useFeedback, useRun } from '@/components/ui/overlay';
import { Badge, Button, DetailList, KpiCard, Panel, SectionTitle, StatusBadge } from '@/components/ui/primitives';
import { deleteAgreement, renewAgreement, saveAgreement, setAgreementStatus, type AgreementInput } from '@/data/actions';
import { formatDate, formatMoney, formatMoneyShort } from '@/data/format';
import { agreementState, byId, can, customerName, siteName, scopedCustomerIds } from '@/data/selectors';
import type { Agreement, Database } from '@/data/types';
import { useNow } from '@/hooks/use-now';
import { useDb, usePanelParams } from '@/hooks/use-workspace';
import { ActivityFeed, InsightPanel, RecordLink, customerOptions } from '../shared';

const DAY = 86_400_000;
const kinds: Agreement['kind'][] = ['Maintenance contract', 'Call-out agreement', 'Full service', 'Inspection programme'];
const billing: Agreement['billing'][] = ['Monthly fixed', 'Per job', 'Fixed + call-outs'];

function AgreementForm({ db, record, onClose }: { db: Database; record?: Agreement; onClose: () => void }) {
  const run = useRun();
  const now = useNow();
  const initial: AgreementInput = record
    ? {
        title: record.title,
        customerId: record.customerId,
        siteIds: record.siteIds,
        kind: record.kind,
        startDate: record.startDate,
        endDate: record.endDate,
        monthlyValue: record.monthlyValue,
        responseHours: record.responseHours,
        resolutionHours: record.resolutionHours,
        authorisesWorkWithoutQuote: record.authorisesWorkWithoutQuote,
        billing: record.billing,
        terms: record.terms,
      }
    : {
        title: '',
        customerId: '',
        siteIds: [],
        kind: 'Maintenance contract',
        startDate: now.toISOString(),
        endDate: new Date(now.getTime() + 365 * DAY).toISOString(),
        monthlyValue: 0,
        responseHours: 4,
        resolutionHours: 24,
        authorisesWorkWithoutQuote: false,
        billing: 'Monthly fixed',
        terms: '',
      };
  const fields = (v: AgreementInput): FieldDef<AgreementInput>[] => [
    { name: 'title', label: 'Agreement title', required: true, wide: true },
    { name: 'customerId', label: 'Customer', type: 'select', required: true, options: customerOptions(db), disabled: Boolean(record) },
    { name: 'kind', label: 'Type', type: 'select', required: true, options: enumOpts(kinds) },
    { name: 'siteIds', label: 'Covered sites', type: 'multiselect', required: true, wide: true, options: opts(db.sites.filter((s) => s.customerId === v.customerId), (s) => s.name), hint: v.customerId ? undefined : 'Choose a customer to list its sites.' },
    { name: 'startDate', label: 'Start date', type: 'date', required: true },
    { name: 'endDate', label: 'End date', type: 'date', required: true },
    { name: 'monthlyValue', label: 'Monthly value (R, excl. VAT)', type: 'number', min: 0, required: true },
    { name: 'billing', label: 'Billing', type: 'select', required: true, options: enumOpts(billing) },
    { name: 'responseHours', label: 'Response target (hours)', type: 'number', min: 0.5, required: true },
    { name: 'resolutionHours', label: 'Resolution target (hours)', type: 'number', min: 1, required: true },
    { name: 'authorisesWorkWithoutQuote', label: 'Work authorisation', type: 'checkbox', wide: true, placeholder: 'Work at covered sites can be approved without a quotation' },
    { name: 'terms', label: 'Terms', type: 'textarea', wide: true },
  ];
  return (
    <FormDrawer
      open
      onClose={onClose}
      eyebrow="Service agreement"
      title={record ? `Edit ${record.ref}` : 'New service agreement'}
      initial={initial}
      fields={fields}
      submitLabel={record ? 'Save changes' : 'Create draft'}
      onSubmit={(v) => {
        const siteIds = v.siteIds.filter((id) => byId(db.sites, id)?.customerId === v.customerId);
        return Boolean(run(() => saveAgreement({ ...v, siteIds }, record?.id), record ? 'Agreement updated' : (a) => `${a.ref} created as draft`));
      }}
    />
  );
}

function AgreementDrawer({ db, a, onClose, onEdit }: { db: Database; a: Agreement; onClose: () => void; onEdit: () => void }) {
  const run = useRun();
  const now = useNow();
  const { confirm, prompt } = useFeedback();
  const manage = can(db, 'commercial.manage');
  const state = agreementState(a, now);
  const wos = db.workOrders.filter((w) => w.agreementId === a.id);
  const daysLeft = Math.ceil((new Date(a.endDate).getTime() - now.getTime()) / DAY);
  return (
    <Drawer
      open
      onClose={onClose}
      width="lg"
      eyebrow={`Service agreement · ${a.kind}`}
      title={`${a.ref} · ${a.title}`}
      subtitle={
        <span className="flex flex-wrap items-center gap-2">
          <StatusBadge status={state} />
          {a.authorisesWorkWithoutQuote ? <Badge tone="brand">Authorises work without quote</Badge> : null}
        </span>
      }
      footer={
        manage ? (
          <>
            {a.status === 'Draft' ? (
              <Button
                variant="danger"
                icon={Trash2}
                className="mr-auto"
                onClick={async () => {
                  if (await confirm({ title: `Delete ${a.ref}?`, message: 'Draft agreements can be deleted. This cannot be undone.', confirmLabel: 'Delete', tone: 'danger' })) {
                    if (run(() => deleteAgreement(a.id), `${a.ref} deleted`) !== undefined) onClose();
                  }
                }}
              >
                Delete
              </Button>
            ) : null}
            {['Active', 'Suspended', 'Draft'].includes(a.status) ? (
              <Button
                variant="danger"
                icon={Ban}
                onClick={async () => {
                  if (await confirm({ title: `Terminate ${a.ref}?`, message: 'Covered sites will no longer have agreement terms or work authorisation. The agreement stays on record.', confirmLabel: 'Terminate', tone: 'danger' })) {
                    run(() => setAgreementStatus(a.id, 'Terminated'), `${a.ref} terminated`);
                  }
                }}
              >
                Terminate
              </Button>
            ) : null}
            {a.status === 'Active' ? (
              <Button icon={CirclePause} onClick={() => run(() => setAgreementStatus(a.id, 'Suspended'), `${a.ref} suspended`)}>
                Suspend
              </Button>
            ) : null}
            {!['Expired', 'Terminated'].includes(a.status) ? (
              <Button icon={Pencil} onClick={onEdit}>
                Edit
              </Button>
            ) : null}
            {a.status !== 'Terminated' && a.status !== 'Draft' ? (
              <Button
                icon={RotateCcw}
                onClick={async () => {
                  const months = await prompt({ title: `Renew ${a.ref}`, message: `Extend the end date (currently ${formatDate(a.endDate)}).`, label: 'Extend by how many months?', placeholder: '12', confirmLabel: 'Renew' });
                  const n = Number(months);
                  if (months !== null) run(() => (Number.isInteger(n) && n > 0 && n <= 60 ? renewAgreement(a.id, n) : (() => { throw new Error('Enter a whole number of months between 1 and 60.'); })()), `${a.ref} renewed`);
                }}
              >
                Renew
              </Button>
            ) : null}
            {['Draft', 'Suspended'].includes(a.status) ? (
              <Button variant="primary" icon={Play} onClick={() => run(() => setAgreementStatus(a.id, 'Active'), `${a.ref} activated`)}>
                Activate
              </Button>
            ) : null}
          </>
        ) : null
      }
    >
      {state === 'Expiring' ? (
        <InlineNotice tone="warning" title={`Ends in ${daysLeft} days`} className="mb-5">
          Renew before {formatDate(a.endDate)} to keep agreement terms and work authorisation in place.
        </InlineNotice>
      ) : null}
      <DetailList
        items={[
          ['Customer', <RecordLink key="c" href={`/customers?open=${a.customerId}`}>{customerName(db, a.customerId)}</RecordLink>],
          ['Term', `${formatDate(a.startDate)} – ${formatDate(a.endDate)}`],
          ['Monthly value', `${formatMoney(a.monthlyValue)} excl. VAT`],
          ['Billing', a.billing],
          ['Response target', `${a.responseHours} h`],
          ['Resolution target', `${a.resolutionHours} h`],
        ]}
      />
      <SectionTitle>Covered sites ({a.siteIds.length})</SectionTitle>
      <ul className="flex flex-wrap gap-2">
        {a.siteIds.map((id) => (
          <li key={id}>
            <Badge tone="neutral">
              <MapPin aria-hidden size={12} /> {siteName(db, id)}
            </Badge>
          </li>
        ))}
      </ul>
      {a.terms ? (
        <>
          <SectionTitle>Terms</SectionTitle>
          <p className="whitespace-pre-line text-sm text-charcoal-800">{a.terms}</p>
        </>
      ) : null}
      <SectionTitle>Work under this agreement ({wos.length})</SectionTitle>
      {wos.length === 0 ? <p className="text-sm text-text-muted">No work orders linked yet.</p> : null}
      <ul className="space-y-1.5 text-sm">
        {wos.map((w) => (
          <li key={w.id} className="flex items-center justify-between gap-2">
            <RecordLink href={`/work-orders?open=${w.id}`}>{`${w.ref} – ${w.title}`}</RecordLink>
            <StatusBadge status={w.status} />
          </li>
        ))}
      </ul>
      <SectionTitle>Activity</SectionTitle>
      <ActivityFeed db={db} entityId={a.id} />
    </Drawer>
  );
}

export function AgreementsPage() {
  const db = useDb();
  const now = useNow();
  const panel = usePanelParams();
  const scope = scopedCustomerIds(db);
  const rows = useMemo(() => db.agreements.filter((a) => !scope || scope.has(a.customerId)), [db, scope]);
  const selected = byId(db.agreements, panel.openId ?? undefined);
  const editing = panel.tab === 'edit' && selected;
  const stateOf = (a: Agreement) => agreementState(a, now);
  const active = rows.filter((a) => ['Active', 'Expiring'].includes(stateOf(a)));
  const expiring = rows.filter((a) => stateOf(a) === 'Expiring').sort((a, b) => a.endDate.localeCompare(b.endDate));
  const covered = new Set(active.flatMap((a) => a.siteIds));

  const columns: Column<Agreement>[] = [
    { key: 'ref', header: 'Agreement', sortValue: (a) => a.ref, cell: (a) => <span className="font-medium text-charcoal-900">{a.ref}</span> },
    { key: 'customer', header: 'Customer', sortValue: (a) => customerName(db, a.customerId), cell: (a) => <div><p className="font-medium">{customerName(db, a.customerId)}</p><p className="text-xs text-text-muted">{a.siteIds.length} site{a.siteIds.length === 1 ? '' : 's'}</p></div> },
    { key: 'title', header: 'Scope', sortValue: (a) => a.title, cell: (a) => <div className="max-w-[14rem]"><p className="line-clamp-1">{a.title}</p><p className="text-xs text-text-muted">{a.kind}</p></div> },
    { key: 'end', header: 'Term Ends', sortValue: (a) => a.endDate, csv: (a) => a.endDate, cell: (a) => formatDate(a.endDate) },
    { key: 'value', header: 'Monthly Value', sortValue: (a) => a.monthlyValue, cell: (a) => <span className="tabular-nums">{formatMoney(a.monthlyValue)}</span> },
    { key: 'sla', header: 'Response / Resolution', sortValue: (a) => a.responseHours, csv: (a) => `${a.responseHours}h / ${a.resolutionHours}h`, cell: (a) => `${a.responseHours} h / ${a.resolutionHours} h` },
    { key: 'status', header: 'Status', sortValue: (a) => stateOf(a), cell: (a) => <StatusBadge status={stateOf(a)} /> },
    { key: 'action', header: 'Action', cell: (a) => <RowAction label={stateOf(a) === 'Expiring' ? 'Renew' : 'View'} variant={stateOf(a) === 'Expiring' ? 'primary' : 'outline'} onClick={() => panel.open(a.id)} /> },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        section="Business"
        title="Service Agreements"
        description="Manage agreements with your mining customers: covered sites, service levels, billing and renewals."
        actions={
          can(db, 'commercial.manage') ? (
            <Button variant="primary" icon={Plus} onClick={panel.create}>
              New agreement
            </Button>
          ) : null
        }
      />
      <StatGrid>
        <KpiCard icon={FileCheck} label="Active Agreements" value={active.length} />
        <KpiCard icon={CalendarClock} label="Expiring (30 days)" value={expiring.length} tone={expiring.length ? 'warning' : 'brand'} />
        <KpiCard icon={CircleDollarSign} label="Monthly Contract Value" value={formatMoneyShort(active.reduce((s, a) => s + a.monthlyValue, 0))} hint="Active, excl. VAT" />
        <KpiCard icon={MapPin} label="Sites Covered" value={covered.size} hint={`of ${db.sites.filter((s) => s.active).length} active sites`} />
        <KpiCard icon={ShieldCheck} label="Authorise Work Without Quote" value={active.filter((a) => a.authorisesWorkWithoutQuote).length} />
      </StatGrid>
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_22.5rem]">
        <Panel title="Agreement Register">
          <DataTable
            rows={rows}
            columns={columns}
            searchText={(a) => `${a.ref} ${a.title} ${customerName(db, a.customerId)} ${a.kind}`}
            searchPlaceholder="Search by agreement, customer or scope…"
            filters={[{ id: 'kind', label: 'All types', options: enumOpts(kinds), predicate: (a, v) => a.kind === v }]}
            tabs={[
              { id: 'all', label: 'All', filter: () => true },
              ...(['Active', 'Expiring', 'Draft', 'Suspended', 'Expired', 'Terminated'] as const).map((s) => ({ id: s, label: s, filter: (a: Agreement) => stateOf(a) === s })),
            ]}
            onRowClick={(a) => panel.open(a.id)}
            exportName="service-agreements"
            emptyTitle="No agreements yet"
            emptyMessage="Create an agreement to set service levels and authorise work for a customer’s sites."
          />
        </Panel>
        <div className="space-y-5">
          <Panel title="Agreement Mix">
            <Donut segments={kinds.map((k) => ({ label: k, value: active.filter((a) => a.kind === k).length })).filter((s) => s.value)} centerValue={active.length} centerLabel="Active" size={132} />
          </Panel>
          <Panel title="Upcoming Renewals">
            {expiring.length === 0 ? <p className="text-sm text-text-muted">Nothing ends in the next 30 days.</p> : null}
            <MiniList>
              {expiring.map((a) => (
                <MiniListItem key={a.id} icon={CalendarClock} title={`${a.ref} – ${customerName(db, a.customerId)}`} subtitle={a.title} meta={<span className="text-xs">{formatDate(a.endDate)}</span>} onClick={() => panel.open(a.id)} />
              ))}
            </MiniList>
          </Panel>
          <InsightPanel
            message={
              expiring.length
                ? `${expiring.length} agreement${expiring.length === 1 ? '' : 's'} worth ${formatMoneyShort(expiring.reduce((s, a) => s + a.monthlyValue, 0))} a month end within 30 days. Start renewal conversations now.`
                : 'No agreements need renewal in the next 30 days.'
            }
            action={expiring[0] ? { label: `Review ${expiring[0].ref}`, href: `/service-agreements?open=${expiring[0].id}` } : undefined}
          />
        </div>
      </div>
      {panel.isNew ? <AgreementForm db={db} onClose={panel.close} /> : null}
      {editing ? <AgreementForm key={selected.id} db={db} record={selected} onClose={() => panel.setTab()} /> : null}
      {selected && !editing ? <AgreementDrawer key={selected.id} db={db} a={selected} onClose={panel.close} onEdit={() => panel.setTab('edit')} /> : null}
    </div>
  );
}
