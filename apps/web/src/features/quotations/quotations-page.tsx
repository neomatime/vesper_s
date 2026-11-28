'use client';

import { CircleCheck, CircleX, ClipboardList, Copy, FilePen, Hourglass, Pencil, Percent, Plus, Send, Trash2, Undo2, CircleDollarSign } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useMemo } from 'react';
import { Donut, HBarList } from '@/components/ui/charts';
import { DataTable, RowAction, type Column } from '@/components/ui/data-table';
import { FormDrawer, opts, type FieldDef } from '@/components/ui/form-builder';
import { PageHeader, StatGrid } from '@/components/ui/layout';
import { Drawer, InlineNotice, useFeedback, useRun } from '@/components/ui/overlay';
import { Button, DetailList, KpiCard, Panel, SectionTitle, StatusBadge } from '@/components/ui/primitives';
import {
  decideQuotation,
  deleteQuotation,
  duplicateQuotation,
  saveQuotation,
  sendQuotation,
  withdrawQuotation,
  type QuotationInput,
} from '@/data/actions';
import { formatDate, formatMoney, formatMoneyShort } from '@/data/format';
import { byId, can, customerName, inScope, lineTotals, siteName, withinDays } from '@/data/selectors';
import { quotationStatuses, type Database, type Quotation } from '@/data/types';
import { useNow } from '@/hooks/use-now';
import { useDb, usePanelParams } from '@/hooks/use-workspace';
import { LineItemsEditor } from '../line-items';
import { ActivityFeed, InsightPanel, RecordLink, SiteCell, customerOptions } from '../shared';

const DAY = 86_400_000;

function QuotationForm({ db, record, onClose }: { db: Database; record?: Quotation; onClose: () => void }) {
  const run = useRun();
  const router = useRouter();
  const now = useNow();
  const initial: QuotationInput = record
    ? { title: record.title, customerId: record.customerId, siteId: record.siteId, requestId: record.requestId, validUntil: record.validUntil, lines: record.lines, notes: record.notes }
    : { title: '', customerId: '', siteId: '', validUntil: new Date(now.getTime() + 30 * DAY).toISOString(), lines: [], notes: '' };
  const fields = (v: QuotationInput): FieldDef<QuotationInput>[] => [
    { name: 'title', label: 'Title', required: true, wide: true },
    { name: 'customerId', label: 'Customer', type: 'select', required: true, options: customerOptions(db) },
    { name: 'siteId', label: 'Site', type: 'select', required: true, options: opts(db.sites.filter((s) => s.customerId === v.customerId), (s) => s.name), hint: v.customerId ? undefined : 'Choose a customer first.' },
    { name: 'requestId', label: 'Linked service request', type: 'select', options: opts(db.requests.filter((r) => r.customerId === v.customerId && !r.quotationId && ['New', 'Triage', 'Assessment'].includes(r.status)), (r) => `${r.ref} — ${r.title}`), emptyLabel: 'None', disabled: Boolean(record) },
    { name: 'validUntil', label: 'Valid until', type: 'date', required: true },
    { name: 'notes', label: 'Notes & terms', type: 'textarea', wide: true },
  ];
  return (
    <FormDrawer
      open
      width="lg"
      onClose={onClose}
      eyebrow="Quotation"
      title={record ? `Edit ${record.ref}` : 'New quotation'}
      initial={initial}
      fields={fields}
      submitLabel={record ? 'Save draft' : 'Create draft'}
      onSubmit={(v) => {
        const siteOk = byId(db.sites, v.siteId)?.customerId === v.customerId;
        const saved = run(() => saveQuotation({ ...v, siteId: siteOk ? v.siteId : '' }, record?.id), record ? 'Quotation saved' : (q) => `${q.ref} drafted`);
        if (saved && !record) router.replace(`/quotations?open=${saved.id}`, { scroll: false });
        return Boolean(saved) && Boolean(record);
      }}
    >
      {(values, set) => <LineItemsEditor lines={values.lines} vatRate={db.organisation.vatRate} onChange={(lines) => set({ lines })} />}
    </FormDrawer>
  );
}

function QuotationDrawer({ db, q, onClose, onEdit }: { db: Database; q: Quotation; onClose: () => void; onEdit: () => void }) {
  const run = useRun();
  const router = useRouter();
  const now = useNow();
  const { confirm, prompt } = useFeedback();
  const manage = can(db, 'commercial.manage');
  const request = byId(db.requests, q.requestId);
  const wo = byId(db.workOrders, q.workOrderId);
  const expired = q.status === 'Sent' && new Date(q.validUntil) < now;
  return (
    <Drawer
      open
      width="lg"
      onClose={onClose}
      eyebrow="Quotation"
      title={`${q.ref} · ${q.title}`}
      subtitle={
        <span className="flex flex-wrap items-center gap-2">
          <StatusBadge status={expired ? 'Expired' : q.status} />
          <span>{customerName(db, q.customerId)}</span>
        </span>
      }
      footer={
        manage ? (
          <>
            <Button
              icon={Copy}
              className="mr-auto"
              onClick={() => {
                const copy = run(() => duplicateQuotation(q.id), (c) => `Duplicated as ${c.ref}`);
                if (copy) router.push(`/quotations?open=${copy.id}`);
              }}
            >
              Duplicate
            </Button>
            {q.status === 'Draft' ? (
              <>
                <Button
                  variant="danger"
                  icon={Trash2}
                  onClick={async () => {
                    if (await confirm({ title: `Delete ${q.ref}?`, message: 'Draft quotations can be deleted. This cannot be undone.', confirmLabel: 'Delete', tone: 'danger' })) {
                      if (run(() => deleteQuotation(q.id), `${q.ref} deleted`) !== undefined) onClose();
                    }
                  }}
                >
                  Delete
                </Button>
                <Button icon={Pencil} onClick={onEdit}>
                  Edit
                </Button>
                <Button
                  variant="primary"
                  icon={Send}
                  onClick={async () => {
                    if (await confirm({ title: `Mark ${q.ref} as sent?`, message: 'This records that you sent the quotation to the customer. Email delivery is not connected in this demo — send the document yourself.', confirmLabel: 'Mark as sent' })) {
                      run(() => sendQuotation(q.id), `${q.ref} marked as sent`);
                    }
                  }}
                >
                  Mark as sent
                </Button>
              </>
            ) : null}
            {q.status === 'Sent' ? (
              <Button
                icon={Undo2}
                onClick={async () => {
                  if (await confirm({ title: `Withdraw ${q.ref}?`, message: 'The customer can no longer accept it. It stays on record as Withdrawn.', confirmLabel: 'Withdraw', tone: 'danger' })) {
                    run(() => withdrawQuotation(q.id), `${q.ref} withdrawn`);
                  }
                }}
              >
                Withdraw
              </Button>
            ) : null}
            {q.status === 'Sent' ? (
              <>
                <Button
                  variant="danger"
                  icon={CircleX}
                  onClick={async () => {
                    const note = await prompt({ title: 'Record customer decline', message: `Record that ${customerName(db, q.customerId)} declined ${q.ref}.`, label: 'Reason given', confirmLabel: 'Record decline', tone: 'danger' });
                    if (note) run(() => decideQuotation(q.id, 'Declined', note), `${q.ref} declined`);
                  }}
                >
                  Declined
                </Button>
                <Button
                  variant="primary"
                  icon={CircleCheck}
                  disabled={expired}
                  onClick={async () => {
                    const note = await prompt({ title: 'Record customer acceptance', message: 'An approved work order will be created for this quotation.', label: 'Approval reference (e.g. PO number, approver)', confirmLabel: 'Record acceptance' });
                    if (note) {
                      const result = run(() => decideQuotation(q.id, 'Accepted', note), (r) => (r.wo ? `Accepted — ${r.wo.ref} created` : `${q.ref} accepted`));
                      if (result?.wo) router.push(`/work-orders?open=${result.wo.id}`);
                    }
                  }}
                >
                  Accepted
                </Button>
              </>
            ) : null}
            {wo ? (
              <Button variant="primary" icon={ClipboardList} onClick={() => router.push(`/work-orders?open=${wo.id}`)}>
                Open {wo.ref}
              </Button>
            ) : null}
          </>
        ) : (
          <p className="mr-auto text-xs text-text-muted">Your role can view quotations but not change them.</p>
        )
      }
    >
      {expired ? (
        <InlineNotice tone="warning" title="Validity period has passed" className="mb-5">
          This quotation expired on {formatDate(q.validUntil)}. Duplicate it to send a revised offer.
        </InlineNotice>
      ) : null}
      <DetailList
        items={[
          ['Customer', <RecordLink key="c" href={`/customers?open=${q.customerId}`}>{customerName(db, q.customerId)}</RecordLink>],
          ['Site', siteName(db, q.siteId)],
          ['Service request', request ? <RecordLink href={`/service-requests?open=${request.id}`}>{request.ref}</RecordLink> : 'None'],
          ['Valid until', formatDate(q.validUntil)],
          ['Sent', formatDate(q.sentAt)],
          ['Decision', q.decidedAt ? `${q.status} on ${formatDate(q.decidedAt)}` : '—'],
          ['Decision note', q.decisionNote],
          ['Work order', wo ? <RecordLink href={`/work-orders?open=${wo.id}`}>{wo.ref}</RecordLink> : '—'],
        ]}
      />
      <SectionTitle>Offer</SectionTitle>
      <LineItemsEditor lines={q.lines} vatRate={db.organisation.vatRate} readOnly />
      {q.notes ? (
        <>
          <SectionTitle>Notes & terms</SectionTitle>
          <p className="whitespace-pre-line text-sm text-charcoal-800">{q.notes}</p>
        </>
      ) : null}
      <p className="mt-4 text-xs text-text-muted">PDF generation is not connected yet — no quotation document is produced in this demo.</p>
      <SectionTitle>Activity</SectionTitle>
      <ActivityFeed db={db} entityId={q.id} />
    </Drawer>
  );
}

export function QuotationsPage() {
  const db = useDb();
  const now = useNow();
  const panel = usePanelParams();
  const rows = useMemo(() => db.quotations.filter((q) => inScope(db, q.siteId)), [db]);
  const selected = byId(db.quotations, panel.openId ?? undefined);
  const editing = panel.tab === 'edit' && selected;
  const vat = db.organisation.vatRate;
  const total = (q: Quotation) => lineTotals(q.lines, vat).total;
  const sent = rows.filter((q) => q.status === 'Sent');
  const decided = rows.filter((q) => ['Accepted', 'Declined'].includes(q.status) && withinDays(q.decidedAt, 90, now));
  const winRate = decided.length ? (decided.filter((q) => q.status === 'Accepted').length / decided.length) * 100 : 0;
  const expiringSoon = sent.filter((q) => new Date(q.validUntil).getTime() - now.getTime() < 7 * DAY);
  const accepted30 = rows.filter((q) => q.status === 'Accepted' && withinDays(q.decidedAt, 30, now));
  const pipelineByCustomer = Object.values(
    sent.reduce<Record<string, { label: string; value: number }>>((acc, q) => {
      const key = q.customerId;
      acc[key] ??= { label: customerName(db, key), value: 0 };
      acc[key].value += total(q);
      return acc;
    }, {}),
  ).sort((a, b) => b.value - a.value);

  const columns: Column<Quotation>[] = [
    { key: 'ref', header: 'Quote ID', sortValue: (q) => q.ref, cell: (q) => <span className="font-medium text-charcoal-900">{q.ref}</span> },
    { key: 'site', header: 'Customer / Site', sortValue: (q) => customerName(db, q.customerId), cell: (q) => <SiteCell db={db} siteId={q.siteId} /> },
    { key: 'title', header: 'Scope', sortValue: (q) => q.title, cell: (q) => <span className="line-clamp-2 max-w-[14rem]">{q.title}</span> },
    { key: 'request', header: 'Request', sortValue: (q) => byId(db.requests, q.requestId)?.ref ?? '', cell: (q) => (q.requestId ? <RecordLink href={`/service-requests?open=${q.requestId}`}>{byId(db.requests, q.requestId)?.ref ?? '—'}</RecordLink> : '—') },
    { key: 'value', header: 'Value (incl. VAT)', sortValue: (q) => total(q), cell: (q) => <span className="tabular-nums">{formatMoney(total(q))}</span> },
    { key: 'valid', header: 'Valid Until', sortValue: (q) => q.validUntil, csv: (q) => q.validUntil, cell: (q) => <span className={q.status === 'Sent' && new Date(q.validUntil) < now ? 'text-red-700' : ''}>{formatDate(q.validUntil)}</span> },
    { key: 'status', header: 'Status', sortValue: (q) => q.status, cell: (q) => <StatusBadge status={q.status === 'Sent' && new Date(q.validUntil) < now ? 'Expired' : q.status} /> },
    { key: 'action', header: 'Action', cell: (q) => <RowAction label={q.status === 'Draft' ? 'Edit' : q.status === 'Sent' ? 'Record decision' : 'View'} variant={q.status === 'Sent' ? 'primary' : 'outline'} onClick={() => panel.open(q.id)} /> },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        section="Business"
        title="Quotations"
        description="Prepare quotations for your customers, track their decisions and turn accepted work into approved work orders."
        actions={
          can(db, 'commercial.manage') ? (
            <Button variant="primary" icon={Plus} onClick={panel.create}>
              New quotation
            </Button>
          ) : null
        }
      />
      <StatGrid>
        <KpiCard icon={FilePen} label="Open Quotations" value={rows.filter((q) => ['Draft', 'Sent'].includes(q.status)).length} />
        <KpiCard icon={Hourglass} label="Awaiting Decision" value={sent.length} />
        <KpiCard icon={CircleDollarSign} label="Value Awaiting Decision" value={formatMoneyShort(sent.reduce((s, q) => s + total(q), 0))} hint="Incl. VAT" />
        <KpiCard icon={CircleCheck} label="Accepted (30 days)" value={accepted30.length} />
        <KpiCard icon={Percent} label="Win Rate (90 days)" value={`${Math.round(winRate)}%`} hint={`${decided.length} decisions`} />
        <KpiCard icon={Hourglass} label="Expiring Within 7 Days" value={expiringSoon.length} tone={expiringSoon.length ? 'warning' : 'brand'} />
      </StatGrid>
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_22.5rem]">
        <Panel title="Quotation Register">
          <DataTable
            rows={rows}
            columns={columns}
            searchText={(q) => `${q.ref} ${q.title} ${customerName(db, q.customerId)} ${siteName(db, q.siteId)}`}
            searchPlaceholder="Search by quote, customer, site or scope…"
            filters={[{ id: 'customer', label: 'All customers', options: customerOptions(db), predicate: (q, v) => q.customerId === v }]}
            tabs={[{ id: 'all', label: 'All', filter: () => true }, ...quotationStatuses.map((s) => ({ id: s, label: s, filter: (q: Quotation) => q.status === s }))]}
            onRowClick={(q) => panel.open(q.id)}
            exportName="quotations"
            initialSort={{ key: 'ref', dir: 'desc' }}
            emptyTitle="No quotations"
            emptyMessage="Create a quotation from a service request or start one here."
          />
        </Panel>
        <div className="space-y-5">
          <Panel title="Quotation Status">
            <Donut segments={quotationStatuses.map((s) => ({ label: s, value: rows.filter((q) => q.status === s).length })).filter((s) => s.value)} centerValue={rows.length} centerLabel="Quotations" size={132} />
          </Panel>
          <Panel title="Awaiting Decision by Customer">
            <HBarList items={pipelineByCustomer} format={formatMoneyShort} />
          </Panel>
          <InsightPanel
            message={
              expiringSoon.length
                ? `${expiringSoon.length} sent quotation${expiringSoon.length === 1 ? '' : 's'} expire within 7 days (${expiringSoon.map((q) => q.ref).join(', ')}). Follow up with the customer before validity lapses.`
                : sent.length
                  ? `${sent.length} quotation${sent.length === 1 ? ' is' : 's are'} awaiting a customer decision; none expire this week.`
                  : 'No quotations are awaiting a customer decision.'
            }
            action={expiringSoon[0] ? { label: `Open ${expiringSoon[0].ref}`, href: `/quotations?open=${expiringSoon[0].id}` } : undefined}
          />
        </div>
      </div>
      {panel.isNew ? <QuotationForm db={db} onClose={panel.close} /> : null}
      {editing ? <QuotationForm key={selected.id} db={db} record={selected} onClose={() => panel.setTab()} /> : null}
      {selected && !editing ? <QuotationDrawer key={selected.id} db={db} q={selected} onClose={panel.close} onEdit={() => panel.setTab('edit')} /> : null}
    </div>
  );
}
