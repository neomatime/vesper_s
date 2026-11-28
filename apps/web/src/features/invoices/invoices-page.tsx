'use client';

import { Ban, CircleDollarSign, ClipboardCheck, FileText, Hourglass, Pencil, Plus, Receipt, Send, Trash2, TriangleAlert, Wallet } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { HBarList } from '@/components/ui/charts';
import { DataTable, RowAction, type Column } from '@/components/ui/data-table';
import { FormDrawer, type FieldDef } from '@/components/ui/form-builder';
import { PageHeader, StatGrid, Tabs } from '@/components/ui/layout';
import { Drawer, InlineNotice, Modal, useFeedback, useRun } from '@/components/ui/overlay';
import { Button, Checkbox, DatePicker, DetailList, Field, Input, KpiCard, Panel, SectionTitle, Select, StatusBadge } from '@/components/ui/primitives';
import {
  createInvoiceFromWorkOrders,
  deleteDraftInvoice,
  issueInvoice,
  recordPayment,
  saveInvoice,
  voidInvoice,
  voidPayment,
  type InvoiceInput,
} from '@/data/actions';
import { formatDate, formatMoney, formatMoneyShort } from '@/data/format';
import { byId, can, customerName, invoiceSummary, scopedCustomerIds, withinDays } from '@/data/selectors';
import type { Database, Invoice, Payment } from '@/data/types';
import { useNow } from '@/hooks/use-now';
import { useDb, usePanelParams } from '@/hooks/use-workspace';
import { LineItemsEditor } from '../line-items';
import { ActivityFeed, InsightPanel, RecordLink, customerOptions } from '../shared';

const DAY = 86_400_000;
const methods: Payment['method'][] = ['EFT', 'Card', 'Cash', 'Cheque'];

function InvoiceForm({ db, record, onClose }: { db: Database; record?: Invoice; onClose: () => void }) {
  const run = useRun();
  const router = useRouter();
  const now = useNow();
  const initial: InvoiceInput = record
    ? { customerId: record.customerId, dueDate: record.dueDate, lines: record.lines, notes: record.notes }
    : { customerId: '', dueDate: new Date(now.getTime() + db.organisation.paymentTermsDays * DAY).toISOString(), lines: [], notes: '' };
  const fields: FieldDef<InvoiceInput>[] = [
    { name: 'customerId', label: 'Customer', type: 'select', required: true, options: customerOptions(db), disabled: Boolean(record?.workOrderIds.length) },
    { name: 'dueDate', label: 'Due date', type: 'date', required: true },
    { name: 'notes', label: 'Notes / PO reference', type: 'textarea', wide: true },
  ];
  return (
    <FormDrawer
      open
      width="lg"
      onClose={onClose}
      eyebrow="Invoice"
      title={record ? 'Edit draft invoice' : 'New invoice'}
      initial={initial}
      fields={fields}
      submitLabel="Save draft"
      onSubmit={(v) => {
        const saved = run(() => saveInvoice(v, record?.id), 'Draft saved');
        if (saved && !record) router.replace(`/invoices-payments?open=${saved.id}`, { scroll: false });
        return Boolean(saved) && Boolean(record);
      }}
    >
      {(values, set) => <LineItemsEditor lines={values.lines} vatRate={record?.vatRate ?? db.organisation.vatRate} onChange={(lines) => set({ lines })} />}
    </FormDrawer>
  );
}

function PaymentModal({ db, invoice, onClose }: { db: Database; invoice: Invoice; onClose: () => void }) {
  const run = useRun();
  const now = useNow();
  const summary = invoiceSummary(db, invoice, now);
  const [amount, setAmount] = useState(String(summary.balance));
  const [receivedAt, setReceivedAt] = useState<string | undefined>(now.toISOString());
  const [method, setMethod] = useState<Payment['method']>('EFT');
  const [reference, setReference] = useState('');
  const save = () => {
    const result = run(() => recordPayment({ invoiceId: invoice.id, amount: Number(amount), receivedAt: receivedAt ?? now.toISOString(), method, reference }), (r) => `${r.payment.ref} recorded`);
    if (result) onClose();
  };
  return (
    <Modal
      open
      onClose={onClose}
      title={`Record payment · ${invoice.ref}`}
      description={`Outstanding balance ${formatMoney(summary.balance)}. Record money you have already received — no payment is processed here.`}
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button variant="primary" onClick={save}>
            Record payment
          </Button>
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Amount received (R)" htmlFor="pay-amount" required>
          <Input id="pay-amount" type="number" min={0} step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} />
        </Field>
        <Field label="Date received" htmlFor="pay-date" required>
          <DatePicker id="pay-date" value={receivedAt} onChange={setReceivedAt} clearable={false} />
        </Field>
        <Field label="Method" htmlFor="pay-method" required>
          <Select id="pay-method" value={method} onChange={(e) => setMethod(e.target.value as Payment['method'])}>
            {methods.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Bank / remittance reference" htmlFor="pay-ref" required>
          <Input id="pay-ref" value={reference} onChange={(e) => setReference(e.target.value)} />
        </Field>
      </div>
    </Modal>
  );
}

function InvoiceDrawer({ db, inv, onClose, onEdit }: { db: Database; inv: Invoice; onClose: () => void; onEdit: () => void }) {
  const run = useRun();
  const now = useNow();
  const { confirm, prompt } = useFeedback();
  const [paying, setPaying] = useState(false);
  const manage = can(db, 'finance.manage');
  const s = invoiceSummary(db, inv, now);
  const payments = db.payments.filter((p) => p.invoiceId === inv.id);
  return (
    <>
      <Drawer
        open
        width="lg"
        onClose={onClose}
        eyebrow="Invoice"
        title={`${inv.ref ?? 'Draft invoice'} · ${customerName(db, inv.customerId)}`}
        subtitle={
          <span className="flex flex-wrap items-center gap-3">
            <StatusBadge status={s.status} />
            <span>Total {formatMoney(s.total)}</span>
            {inv.status === 'Issued' ? <span>Balance {formatMoney(s.balance)}</span> : null}
          </span>
        }
        footer={
          manage ? (
            <>
              {inv.status === 'Draft' ? (
                <>
                  <Button
                    variant="danger"
                    icon={Trash2}
                    className="mr-auto"
                    onClick={async () => {
                      if (await confirm({ title: 'Delete draft invoice?', message: 'Drafts have no invoice number yet and can be deleted. Linked work orders become ready to invoice again.', confirmLabel: 'Delete draft', tone: 'danger' })) {
                        if (run(() => deleteDraftInvoice(inv.id), 'Draft deleted') !== undefined) onClose();
                      }
                    }}
                  >
                    Delete draft
                  </Button>
                  <Button icon={Pencil} onClick={onEdit}>
                    Edit
                  </Button>
                  <Button
                    variant="primary"
                    icon={Send}
                    onClick={async () => {
                      if (await confirm({ title: 'Issue invoice?', message: `An invoice number is assigned and the invoice can no longer be edited or deleted — only voided. Email delivery and PDF generation are not connected in this demo.`, confirmLabel: 'Issue invoice' })) {
                        run(() => issueInvoice(inv.id), 'Invoice issued');
                      }
                    }}
                  >
                    Issue
                  </Button>
                </>
              ) : null}
              {inv.status === 'Issued' ? (
                <>
                  <Button
                    variant="danger"
                    icon={Ban}
                    className="mr-auto"
                    onClick={async () => {
                      const reason = await prompt({ title: `Void ${inv.ref}?`, message: 'Issued invoices are never deleted. Voiding keeps the record and its number for your audit trail. Void any recorded payments first.', label: 'Reason', confirmLabel: 'Void invoice', tone: 'danger' });
                      if (reason) run(() => voidInvoice(inv.id, reason), `${inv.ref} voided`);
                    }}
                  >
                    Void
                  </Button>
                  {s.balance > 0 ? (
                    <Button variant="primary" icon={Wallet} onClick={() => setPaying(true)}>
                      Record payment
                    </Button>
                  ) : null}
                </>
              ) : null}
            </>
          ) : (
            <p className="mr-auto text-xs text-text-muted">Your role can view invoices but not change them.</p>
          )
        }
      >
        {inv.status === 'Void' ? (
          <InlineNotice tone="warning" title={`Voided ${formatDate(inv.voidedAt)}`} className="mb-5">
            {inv.voidReason}
          </InlineNotice>
        ) : null}
        <DetailList
          items={[
            ['Customer', <RecordLink key="c" href={`/customers?open=${inv.customerId}`}>{customerName(db, inv.customerId)}</RecordLink>],
            ['Invoice number', inv.ref ?? 'Assigned when issued'],
            ['Issued', formatDate(inv.issueDate)],
            ['Due', formatDate(inv.dueDate)],
            ['Paid to date', formatMoney(s.paid)],
            ['Balance', formatMoney(s.balance)],
            ['Work orders', inv.workOrderIds.length ? <span className="flex flex-wrap gap-2">{inv.workOrderIds.map((id) => <RecordLink key={id} href={`/work-orders?open=${id}`}>{byId(db.workOrders, id)?.ref ?? id}</RecordLink>)}</span> : 'Not linked to work orders'],
            ['Notes', inv.notes],
          ]}
        />
        <SectionTitle>Lines</SectionTitle>
        <LineItemsEditor lines={inv.lines} vatRate={inv.vatRate} readOnly />
        <SectionTitle>Payments ({payments.length})</SectionTitle>
        {payments.length === 0 ? <p className="text-sm text-text-muted">No payments recorded.</p> : null}
        <ul className="space-y-2">
          {payments.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border px-3.5 py-2.5 text-sm">
              <span>
                <span className="font-medium">{p.ref}</span> · {formatDate(p.receivedAt)} · {p.method} · {p.reference}
                {p.status === 'Void' ? <span className="block text-xs text-text-muted">Voided: {p.voidReason}</span> : null}
              </span>
              <span className="flex items-center gap-2">
                <span className={p.status === 'Void' ? 'tabular-nums text-charcoal-400 line-through' : 'tabular-nums'}>{formatMoney(p.amount)}</span>
                <StatusBadge status={p.status} />
                {manage && p.status === 'Recorded' ? (
                  <Button
                    size="xs"
                    variant="danger"
                    onClick={async () => {
                      const reason = await prompt({ title: `Void ${p.ref}?`, message: 'Recorded payments are never deleted. The voided entry stays visible.', label: 'Reason', confirmLabel: 'Void payment', tone: 'danger' });
                      if (reason) run(() => voidPayment(p.id, reason), `${p.ref} voided`);
                    }}
                  >
                    Void
                  </Button>
                ) : null}
              </span>
            </li>
          ))}
        </ul>
        <SectionTitle>Activity</SectionTitle>
        <ActivityFeed db={db} entityId={inv.id} />
      </Drawer>
      {paying ? <PaymentModal db={db} invoice={inv} onClose={() => setPaying(false)} /> : null}
    </>
  );
}

function InvoiceWorkModal({ db, onClose }: { db: Database; onClose: () => void }) {
  const run = useRun();
  const router = useRouter();
  const verifyFirst = db.workflowRules.find((r) => r.id === 'wf_3')?.enabled;
  const ready = db.workOrders.filter(
    (w) => (verifyFirst ? ['Verified', 'Closed'] : ['Completed', 'Verified', 'Closed']).includes(w.status) && (!w.invoiceId || byId(db.invoices, w.invoiceId)?.status === 'Void'),
  );
  const [picked, setPicked] = useState<string[]>([]);
  const customer = picked.length ? byId(db.workOrders, picked[0])?.customerId : undefined;
  return (
    <Modal
      open
      size="lg"
      onClose={onClose}
      title="Invoice completed work"
      description={verifyFirst ? 'Verified and closed work orders that have not been invoiced. Select work for one customer.' : 'Completed work orders that have not been invoiced.'}
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button
            variant="primary"
            disabled={!picked.length}
            onClick={() => {
              const inv = run(() => createInvoiceFromWorkOrders(picked), 'Draft invoice created');
              if (inv) {
                onClose();
                router.push(`/invoices-payments?open=${inv.id}`);
              }
            }}
          >
            Create draft ({picked.length})
          </Button>
        </>
      }
    >
      {ready.length === 0 ? <p className="py-6 text-center text-sm text-text-muted">No completed work is waiting to be invoiced.</p> : null}
      <ul className="divide-y divide-border">
        {ready.map((w) => (
          <li key={w.id} className="flex items-center justify-between gap-3 py-2.5">
            <Checkbox
              checked={picked.includes(w.id)}
              disabled={Boolean(customer && customer !== w.customerId)}
              onChange={(c) => setPicked((p) => (c ? [...p, w.id] : p.filter((x) => x !== w.id)))}
              label={
                <span>
                  <span className="font-medium">{w.ref}</span> – {w.title}
                  <span className="block text-xs text-text-muted">{customerName(db, w.customerId)}</span>
                </span>
              }
            />
            <StatusBadge status={w.status} />
          </li>
        ))}
      </ul>
    </Modal>
  );
}

export function InvoicesPage() {
  const db = useDb();
  const now = useNow();
  const panel = usePanelParams();
  const [view, setView] = useState<'invoices' | 'payments'>('invoices');
  const [invoicingWork, setInvoicingWork] = useState(false);
  const scope = scopedCustomerIds(db);
  const invoices = useMemo(() => db.invoices.filter((i) => !scope || scope.has(i.customerId)), [db, scope]);
  const payments = db.payments.filter((p) => invoices.some((i) => i.id === p.invoiceId));
  const selected = byId(db.invoices, panel.openId ?? undefined);
  const editing = panel.tab === 'edit' && selected;
  const sum = (inv: Invoice) => invoiceSummary(db, inv, now);
  const issued = invoices.filter((i) => i.status === 'Issued');
  const outstanding = issued.reduce((s, i) => s + sum(i).balance, 0);
  const overdue = issued.filter((i) => sum(i).status === 'Overdue');
  const collected30 = payments.filter((p) => p.status === 'Recorded' && withinDays(p.receivedAt, 30, now)).reduce((s, p) => s + p.amount, 0);
  const verifyFirst = db.workflowRules.find((r) => r.id === 'wf_3')?.enabled;
  const readyCount = db.workOrders.filter((w) => (verifyFirst ? ['Verified', 'Closed'] : ['Completed', 'Verified', 'Closed']).includes(w.status) && (!w.invoiceId || byId(db.invoices, w.invoiceId)?.status === 'Void')).length;
  const aging = [
    { label: 'Not yet due', value: 0 },
    { label: '1–30 days overdue', value: 0, tone: 'warning' as const },
    { label: '31–60 days overdue', value: 0, tone: 'danger' as const },
    { label: '60+ days overdue', value: 0, tone: 'danger' as const },
  ];
  for (const inv of issued) {
    const { balance } = sum(inv);
    const late = (now.getTime() - new Date(inv.dueDate).getTime()) / DAY;
    aging[late <= 0 ? 0 : late <= 30 ? 1 : late <= 60 ? 2 : 3]!.value += balance;
  }

  const invoiceColumns: Column<Invoice>[] = [
    { key: 'ref', header: 'Invoice', sortValue: (i) => i.ref ?? 'zz', cell: (i) => <span className="font-medium text-charcoal-900">{i.ref ?? <span className="text-charcoal-500">Draft</span>}</span> },
    { key: 'customer', header: 'Customer', sortValue: (i) => customerName(db, i.customerId), cell: (i) => customerName(db, i.customerId) },
    { key: 'wos', header: 'Work Orders', csv: (i) => i.workOrderIds.map((id) => byId(db.workOrders, id)?.ref).join(' '), cell: (i) => (i.workOrderIds.length ? i.workOrderIds.map((id) => byId(db.workOrders, id)?.ref).join(', ') : '—') },
    { key: 'issued', header: 'Issued', sortValue: (i) => i.issueDate ?? '', csv: (i) => i.issueDate ?? '', cell: (i) => formatDate(i.issueDate) },
    { key: 'due', header: 'Due', sortValue: (i) => i.dueDate, csv: (i) => i.dueDate, cell: (i) => <span className={sum(i).status === 'Overdue' ? 'text-red-700' : ''}>{formatDate(i.dueDate)}</span> },
    { key: 'total', header: 'Total', sortValue: (i) => sum(i).total, cell: (i) => <span className="tabular-nums">{formatMoney(sum(i).total)}</span> },
    { key: 'balance', header: 'Balance', sortValue: (i) => (i.status === 'Issued' ? sum(i).balance : 0), cell: (i) => <span className="tabular-nums">{i.status === 'Issued' ? formatMoney(sum(i).balance) : '—'}</span> },
    { key: 'status', header: 'Status', sortValue: (i) => sum(i).status, cell: (i) => <StatusBadge status={sum(i).status} /> },
    { key: 'action', header: 'Action', cell: (i) => <RowAction label={i.status === 'Draft' ? 'Review' : sum(i).balance > 0 && i.status === 'Issued' ? 'Record payment' : 'View'} variant={i.status === 'Draft' ? 'primary' : 'outline'} onClick={() => panel.open(i.id)} /> },
  ];
  const paymentColumns: Column<Payment>[] = [
    { key: 'ref', header: 'Payment', sortValue: (p) => p.ref, cell: (p) => <span className="font-medium">{p.ref}</span> },
    { key: 'invoice', header: 'Invoice', sortValue: (p) => byId(db.invoices, p.invoiceId)?.ref ?? '', cell: (p) => <RecordLink href={`/invoices-payments?open=${p.invoiceId}`}>{byId(db.invoices, p.invoiceId)?.ref ?? '—'}</RecordLink> },
    { key: 'customer', header: 'Customer', sortValue: (p) => customerName(db, byId(db.invoices, p.invoiceId)?.customerId), cell: (p) => customerName(db, byId(db.invoices, p.invoiceId)?.customerId) },
    { key: 'date', header: 'Received', sortValue: (p) => p.receivedAt, csv: (p) => p.receivedAt, cell: (p) => formatDate(p.receivedAt) },
    { key: 'method', header: 'Method', sortValue: (p) => p.method, cell: (p) => p.method },
    { key: 'reference', header: 'Reference', sortValue: (p) => p.reference, cell: (p) => p.reference },
    { key: 'amount', header: 'Amount', sortValue: (p) => p.amount, cell: (p) => <span className={p.status === 'Void' ? 'tabular-nums text-charcoal-400 line-through' : 'tabular-nums'}>{formatMoney(p.amount)}</span> },
    { key: 'status', header: 'Status', sortValue: (p) => p.status, cell: (p) => <StatusBadge status={p.status} /> },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        section="Business"
        title="Invoices & Payments"
        description="Invoice completed work, record customer payments and keep track of what is outstanding."
        actions={
          can(db, 'finance.manage') ? (
            <>
              <Button icon={ClipboardCheck} onClick={() => setInvoicingWork(true)}>
                Invoice completed work
              </Button>
              <Button variant="primary" icon={Plus} onClick={panel.create}>
                New invoice
              </Button>
            </>
          ) : null
        }
      />
      <StatGrid>
        <KpiCard icon={CircleDollarSign} label="Outstanding" value={formatMoneyShort(outstanding)} hint={`${issued.filter((i) => sum(i).balance > 0).length} issued invoices`} />
        <KpiCard icon={TriangleAlert} label="Overdue" value={formatMoneyShort(overdue.reduce((s, i) => s + sum(i).balance, 0))} hint={`${overdue.length} invoices`} tone="danger" />
        <KpiCard icon={Wallet} label="Collected (30 days)" value={formatMoneyShort(collected30)} />
        <KpiCard icon={FileText} label="Draft Invoices" value={invoices.filter((i) => i.status === 'Draft').length} />
        <KpiCard icon={Hourglass} label="Ready to Invoice" value={readyCount} hint="Completed work not yet invoiced" onClick={() => setInvoicingWork(true)} />
      </StatGrid>
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_22.5rem]">
        <Panel>
          <Tabs<'invoices' | 'payments'>
            value={view}
            onChange={setView}
            tabs={[
              { id: 'invoices', label: 'Invoices', count: invoices.length },
              { id: 'payments', label: 'Payments', count: payments.length },
            ]}
            className="mb-4"
          />
          {view === 'invoices' ? (
            <DataTable
              key="inv"
              rows={invoices}
              columns={invoiceColumns}
              searchText={(i) => `${i.ref ?? 'draft'} ${customerName(db, i.customerId)} ${i.workOrderIds.map((id) => byId(db.workOrders, id)?.ref).join(' ')} ${i.notes}`}
              searchPlaceholder="Search by invoice, customer, work order or note…"
              tabs={[
                { id: 'all', label: 'All', filter: () => true },
                ...(['Draft', 'Unpaid', 'Partially paid', 'Overdue', 'Paid', 'Void'] as const).map((s) => ({ id: s, label: s, filter: (i: Invoice) => sum(i).status === s })),
              ]}
              filters={[{ id: 'customer', label: 'All customers', options: customerOptions(db), predicate: (i, v) => i.customerId === v }]}
              onRowClick={(i) => panel.open(i.id)}
              exportName="invoices"
              initialSort={{ key: 'issued', dir: 'desc' }}
              emptyTitle="No invoices yet"
              emptyMessage="Invoice completed work or create an invoice manually."
            />
          ) : (
            <DataTable
              key="pay"
              rows={payments}
              columns={paymentColumns}
              searchText={(p) => `${p.ref} ${p.reference} ${byId(db.invoices, p.invoiceId)?.ref ?? ''} ${p.method}`}
              searchPlaceholder="Search by payment, reference or invoice…"
              onRowClick={(p) => panel.open(p.invoiceId)}
              exportName="payments"
              initialSort={{ key: 'date', dir: 'desc' }}
              emptyTitle="No payments recorded"
            />
          )}
        </Panel>
        <div className="space-y-5">
          <Panel title="Receivables Ageing">
            <HBarList items={aging} format={formatMoneyShort} />
          </Panel>
          <InsightPanel
            icon={Receipt}
            message={
              overdue.length
                ? `${overdue.length} invoice${overdue.length === 1 ? ' is' : 's are'} overdue, totalling ${formatMoneyShort(overdue.reduce((s, i) => s + sum(i).balance, 0))}. Oldest: ${[...overdue].sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0]!.ref}.`
                : readyCount
                  ? `No invoices are overdue. ${readyCount} completed work order${readyCount === 1 ? ' is' : 's are'} ready to invoice.`
                  : 'No invoices are overdue and no completed work is waiting to be invoiced.'
            }
            action={overdue[0] ? { label: `Open ${overdue[0].ref}`, href: `/invoices-payments?open=${overdue[0].id}` } : undefined}
          />
          <p className="px-1 text-xs leading-relaxed text-text-muted">
            Payments are recorded manually from remittances. Online payment collection, PDF invoices and accounting-system sync are not connected yet.
          </p>
        </div>
      </div>
      {invoicingWork ? <InvoiceWorkModal db={db} onClose={() => setInvoicingWork(false)} /> : null}
      {panel.isNew ? <InvoiceForm db={db} onClose={panel.close} /> : null}
      {editing ? <InvoiceForm key={selected.id} db={db} record={selected} onClose={() => panel.setTab()} /> : null}
      {selected && !editing ? <InvoiceDrawer key={selected.id} db={db} inv={selected} onClose={panel.close} onEdit={() => panel.setTab('edit')} /> : null}
    </div>
  );
}
