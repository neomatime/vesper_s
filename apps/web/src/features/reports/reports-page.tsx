'use client';

import { CalendarClock, Copy, FileChartColumn, FileDown, Pencil, Play, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { DataTable, downloadCsv, type Column } from '@/components/ui/data-table';
import { FormDrawer, enumOpts, type FieldDef } from '@/components/ui/form-builder';
import { PageHeader } from '@/components/ui/layout';
import { InlineNotice, Modal, useFeedback, useRun } from '@/components/ui/overlay';
import { Badge, Button, Card, IconButton, Panel } from '@/components/ui/primitives';
import { deleteReport, duplicateReport, logExport, markReportRun, saveReport, type ReportInput } from '@/data/actions';
import { formatDate, formatDateTime, formatMoney } from '@/data/format';
import { byId, can, customerName, invoiceSummary, lineTotals, siteName, stockOnHand, stockStatus, teamName, userName, workOrderSla } from '@/data/selectors';
import { reportTypes, type Database, type ReportType, type SavedReport } from '@/data/types';
import { useNow } from '@/hooks/use-now';
import { useDb } from '@/hooks/use-workspace';
import { customerOptions } from '../shared';

const DAY = 86_400_000;
const periodOptions = [7, 14, 30, 90, 180, 365].map((d) => ({ value: String(d), label: `Last ${d} days` }));

const descriptions: Record<ReportType, string> = {
  'Work order summary': 'Every work order created in the period with status, timing and labour.',
  'SLA performance': 'Completed work against SLA due times.',
  'Revenue & invoicing': 'Invoices issued in the period with VAT, payments and balances.',
  'Technician utilisation': 'Completed work and labour hours per team member.',
  'Inventory valuation': 'Current stock on hand and value (period not applicable).',
  'Customer activity': 'Requests, completed work, invoicing and balances per customer.',
};

interface ReportResult {
  headers: string[];
  rows: Array<Array<string | number>>;
}

function generate(db: Database, report: Pick<SavedReport, 'type' | 'periodDays' | 'customerId'>, now: Date): ReportResult {
  const from = now.getTime() - report.periodDays * DAY;
  const inPeriod = (iso?: string) => Boolean(iso) && new Date(iso!).getTime() >= from && new Date(iso!).getTime() <= now.getTime();
  const forCustomer = (id: string) => !report.customerId || id === report.customerId;
  switch (report.type) {
    case 'Work order summary':
      return {
        headers: ['Work order', 'Title', 'Customer', 'Site', 'Priority', 'Status', 'Created', 'Completed', 'Labour hours'],
        rows: db.workOrders.filter((w) => inPeriod(w.createdAt) && forCustomer(w.customerId)).map((w) => [w.ref, w.title, customerName(db, w.customerId), siteName(db, w.siteId), w.priority, w.status, formatDate(w.createdAt), formatDate(w.completedAt), w.labourHours]),
      };
    case 'SLA performance':
      return {
        headers: ['Work order', 'Customer', 'Priority', 'Due', 'Completed', 'SLA result'],
        rows: db.workOrders.filter((w) => inPeriod(w.completedAt) && forCustomer(w.customerId)).map((w) => [w.ref, customerName(db, w.customerId), w.priority, formatDateTime(w.dueAt), formatDateTime(w.completedAt), workOrderSla(w, now)]),
      };
    case 'Revenue & invoicing':
      return {
        headers: ['Invoice', 'Customer', 'Issued', 'Due', 'Subtotal', 'VAT', 'Total', 'Paid', 'Balance', 'Status'],
        rows: db.invoices
          .filter((i) => i.status !== 'Draft' && inPeriod(i.issueDate) && forCustomer(i.customerId))
          .map((i) => {
            const s = invoiceSummary(db, i, now);
            return [i.ref ?? '', customerName(db, i.customerId), formatDate(i.issueDate), formatDate(i.dueDate), s.subtotal, s.vat, s.total, s.paid, i.status === 'Void' ? 0 : s.balance, s.status];
          }),
      };
    case 'Technician utilisation':
      return {
        headers: ['Technician', 'Trade', 'Team', 'Team work orders completed', 'Labour hours (team share)'],
        rows: db.technicians
          .filter((t) => t.status !== 'Inactive')
          .map((t) => {
            const done = db.workOrders.filter((w) => w.teamId && w.teamId === t.teamId && inPeriod(w.completedAt) && forCustomer(w.customerId));
            const members = Math.max(1, db.technicians.filter((x) => x.teamId === t.teamId && x.status !== 'Inactive').length);
            return [t.name, t.trade, teamName(db, t.teamId), done.length, Math.round((done.reduce((s, w) => s + w.labourHours, 0) / members) * 10) / 10];
          }),
      };
    case 'Inventory valuation':
      return {
        headers: ['SKU', 'Item', 'Category', 'On hand', 'Unit cost', 'Value', 'Status'],
        rows: db.inventory.filter((i) => !i.archived).map((i) => [i.sku, i.name, i.category, stockOnHand(db, i.id), i.unitCost, stockOnHand(db, i.id) * i.unitCost, stockStatus(db, i.id).status]),
      };
    case 'Customer activity':
      return {
        headers: ['Customer', 'Requests', 'Work orders completed', 'Invoiced (excl. VAT)', 'Outstanding'],
        rows: db.customers
          .filter((c) => forCustomer(c.id))
          .map((c) => [
            c.name,
            db.requests.filter((r) => r.customerId === c.id && inPeriod(r.createdAt)).length,
            db.workOrders.filter((w) => w.customerId === c.id && inPeriod(w.completedAt)).length,
            db.invoices.filter((i) => i.customerId === c.id && i.status === 'Issued' && inPeriod(i.issueDate)).reduce((s, i) => s + lineTotals(i.lines, i.vatRate).subtotal, 0),
            db.invoices.filter((i) => i.customerId === c.id && i.status === 'Issued').reduce((s, i) => s + invoiceSummary(db, i, now).balance, 0),
          ]),
      };
  }
}

const moneyHeaders = new Set(['Subtotal', 'VAT', 'Total', 'Paid', 'Balance', 'Unit cost', 'Value', 'Invoiced (excl. VAT)', 'Outstanding']);

function ReportRunModal({ db, report, onClose }: { db: Database; report: SavedReport; onClose: () => void }) {
  const now = useNow();
  const [result] = useState(() => generate(db, report, now));
  const rows = result.rows.map((cells, i) => ({ id: String(i), cells }));
  const columns: Column<{ id: string; cells: Array<string | number> }>[] = result.headers.map((h, i) => ({
    key: String(i),
    header: h,
    sortValue: (r) => r.cells[i] ?? '',
    cell: (r) => {
      const v = r.cells[i];
      return typeof v === 'number' && moneyHeaders.has(h) ? <span className="tabular-nums">{formatMoney(v)}</span> : String(v ?? '');
    },
  }));
  return (
    <Modal
      open
      size="lg"
      onClose={onClose}
      title={report.name}
      description={`${report.type} · ${report.type === 'Inventory valuation' ? 'current stock' : `last ${report.periodDays} days`}${report.customerId ? ` · ${customerName(db, report.customerId)}` : ''} · ${result.rows.length} rows · run ${formatDateTime(now.toISOString())}`}
      footer={
        <>
          <Button onClick={onClose}>Close</Button>
          <Button
            variant="primary"
            icon={FileDown}
            disabled={!result.rows.length}
            onClick={() => {
              downloadCsv(report.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'), result.headers, result.rows);
              logExport(`Report: ${report.name}`, result.rows.length);
            }}
          >
            Export CSV
          </Button>
        </>
      }
    >
      <DataTable rows={rows} columns={columns} pageSize={8} compact emptyTitle="No data for this period" emptyMessage="Try a longer period or a different customer." />
    </Modal>
  );
}

function ReportForm({ db, record, onClose }: { db: Database; record?: SavedReport; onClose: () => void }) {
  const run = useRun();
  const initial = { name: record?.name ?? '', type: record?.type ?? ('Work order summary' as ReportType), periodDays: String(record?.periodDays ?? 30), customerId: record?.customerId };
  type FormValues = typeof initial;
  const fields: FieldDef<FormValues>[] = [
    { name: 'name', label: 'Report name', required: true, wide: true },
    { name: 'type', label: 'Report type', type: 'select', required: true, options: enumOpts(reportTypes), wide: true },
    { name: 'periodDays', label: 'Period', type: 'select', required: true, options: periodOptions },
    { name: 'customerId', label: 'Customer', type: 'select', options: customerOptions(db), emptyLabel: 'All customers' },
  ];
  return (
    <FormDrawer
      open
      onClose={onClose}
      eyebrow="Saved report"
      title={record ? `Edit ${record.name}` : 'New report'}
      initial={initial}
      fields={fields}
      submitLabel={record ? 'Save report' : 'Save report'}
      onSubmit={(v) => {
        const input: ReportInput = { name: v.name, type: v.type, periodDays: Number(v.periodDays), customerId: v.customerId || undefined };
        return Boolean(run(() => saveReport(input, record?.id), record ? 'Report updated' : 'Report saved'));
      }}
    />
  );
}

export function ReportsPage() {
  const db = useDb();
  const run = useRun();
  const { confirm } = useFeedback();
  const [running, setRunning] = useState<SavedReport | null>(null);
  const [form, setForm] = useState<{ record?: SavedReport } | null>(null);
  const manage = can(db, 'reports.manage');

  const start = (r: SavedReport) => {
    markReportRun(r.id);
    setRunning(r);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        section="Intelligence"
        title="Reports"
        description="Run, save, duplicate and export operational and financial reports built from your records."
        actions={
          manage ? (
            <Button variant="primary" icon={Plus} onClick={() => setForm({})}>
              New report
            </Button>
          ) : null
        }
      />
      <InlineNotice title="Export formats" >
        Reports run instantly on your current data and export as CSV. PDF output and scheduled email delivery depend on the reporting service, which is not connected yet — no report is scheduled or emailed.
      </InlineNotice>

      <Panel title="Report Library" description="Quick-run any standard report for the last 30 days.">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {reportTypes.map((type) => (
            <Card key={type} className="flex flex-col p-4 shadow-none">
              <div className="flex items-start gap-3">
                <FileChartColumn aria-hidden size={22} strokeWidth={1.5} className="mt-0.5 shrink-0 text-brand-700" />
                <div>
                  <p className="text-sm font-medium text-charcoal-900">{type}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-text-muted">{descriptions[type]}</p>
                </div>
              </div>
              <div className="mt-3 flex gap-2">
                <Button size="sm" icon={Play} onClick={() => setRunning({ id: `adhoc-${type}`, name: type, type, periodDays: 30, ownerId: db.currentUserId, createdAt: '', updatedAt: '' })}>
                  Run
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </Panel>

      <Panel title={`Saved Reports (${db.reports.length})`}>
        {db.reports.length === 0 ? <p className="py-6 text-center text-sm text-text-muted">No saved reports. Save a report to re-run it with the same settings.</p> : null}
        <ul className="divide-y divide-border">
          {db.reports.map((r) => (
            <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 py-3.5">
              <div className="min-w-0">
                <p className="text-sm font-medium text-charcoal-900">{r.name}</p>
                <p className="text-xs text-text-muted">
                  {r.type} · {r.type === 'Inventory valuation' ? 'current stock' : `last ${r.periodDays} days`}
                  {r.customerId ? ` · ${customerName(db, r.customerId)}` : ''} · {userName(db, r.ownerId)} · {r.lastRunAt ? `last run ${formatDateTime(r.lastRunAt)}` : 'never run'}
                </p>
              </div>
              <div className="flex items-center gap-1">
                <Badge tone="muted">
                  <CalendarClock aria-hidden size={12} /> No schedule
                </Badge>
                <Button size="sm" variant="primary" icon={Play} onClick={() => start(r)}>
                  Run
                </Button>
                {manage ? (
                  <>
                    <IconButton icon={Pencil} label={`Edit ${r.name}`} onClick={() => setForm({ record: r })} />
                    <IconButton icon={Copy} label={`Duplicate ${r.name}`} onClick={() => run(() => duplicateReport(r.id), 'Report duplicated')} />
                    <IconButton
                      icon={Trash2}
                      label={`Delete ${r.name}`}
                      onClick={async () => {
                        if (await confirm({ title: `Delete “${r.name}”?`, message: 'Only the saved settings are deleted; your data is unaffected.', confirmLabel: 'Delete', tone: 'danger' })) run(() => deleteReport(r.id), 'Report deleted');
                      }}
                    />
                  </>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      </Panel>

      {running ? <ReportRunModal key={running.id + (running.lastRunAt ?? '')} db={db} report={byId(db.reports, running.id) ?? running} onClose={() => setRunning(null)} /> : null}
      {form ? <ReportForm key={form.record?.id ?? 'new'} db={db} record={form.record} onClose={() => setForm(null)} /> : null}
    </div>
  );
}
