'use client';

import { CircleCheck, CircleDollarSign, Clock, Download, Gauge, ShieldCheck, Wallet } from 'lucide-react';
import { useMemo, useState } from 'react';
import { BarChart, Donut, HBarList } from '@/components/ui/charts';
import { downloadCsv } from '@/components/ui/data-table';
import { PageHeader, StatGrid } from '@/components/ui/layout';
import { Button, Field, KpiCard, Panel, Select } from '@/components/ui/primitives';
import { logExport } from '@/data/actions';
import { formatDuration, formatMoneyShort } from '@/data/format';
import { customerName, inScope, lineTotals, workOrderSla } from '@/data/selectors';
import { serviceTypes, type WorkOrder } from '@/data/types';
import { useNow } from '@/hooks/use-now';
import { useDb } from '@/hooks/use-workspace';

const DAY = 86_400_000;
const periods = [
  { days: 30, label: 'Last 30 days' },
  { days: 90, label: 'Last 90 days' },
  { days: 180, label: 'Last 6 months' },
  { days: 365, label: 'Last 12 months' },
];

const pct = (n: number, d: number) => (d ? (n / d) * 100 : 0);

export function PerformancePage() {
  const db = useDb();
  const now = useNow();
  const [days, setDays] = useState(90);
  const [customerId, setCustomerId] = useState('');
  const [teamId, setTeamId] = useState('');

  const from = now.getTime() - days * DAY;
  const inPeriod = (iso?: string) => Boolean(iso) && new Date(iso!).getTime() >= from && new Date(iso!).getTime() <= now.getTime();
  const wos = useMemo(
    () => db.workOrders.filter((w) => inScope(db, w.siteId) && (!customerId || w.customerId === customerId) && (!teamId || w.teamId === teamId) && w.status !== 'Cancelled'),
    [db, customerId, teamId],
  );
  const completed = wos.filter((w) => inPeriod(w.completedAt));
  const created = wos.filter((w) => inPeriod(w.createdAt));
  const met = completed.filter((w) => workOrderSla(w, now) === 'Met');
  const firstFix = completed.filter((w) => !w.notes.some((n) => /revisit|return visit/i.test(n.text)));
  const durations = completed.map((w) => new Date(w.completedAt!).getTime() - new Date(w.createdAt).getTime()).filter((v) => v > 0);
  const avgDuration = durations.length ? durations.reduce((a, b) => a + b, 0) / durations.length : 0;
  const invoices = db.invoices.filter((i) => i.status === 'Issued' && inPeriod(i.issueDate) && (!customerId || i.customerId === customerId));
  const invoiced = invoices.reduce((s, i) => s + lineTotals(i.lines, i.vatRate).subtotal, 0);
  const invoicedGross = invoices.reduce((s, i) => s + lineTotals(i.lines, i.vatRate).total, 0);
  const collected = db.payments.filter((p) => p.status === 'Recorded' && invoices.some((i) => i.id === p.invoiceId)).reduce((s, p) => s + p.amount, 0);

  // Time buckets: weekly for 30 days, monthly otherwise.
  const buckets = useMemo(() => {
    const out: Array<{ label: string; start: number; end: number }> = [];
    if (days <= 30) {
      for (let i = 4; i >= 0; i -= 1) {
        const end = now.getTime() - i * 7 * DAY;
        out.push({ label: new Date(end - 6 * DAY).toLocaleDateString('en-ZA', { day: 'numeric', month: 'short' }), start: end - 7 * DAY, end });
      }
    } else {
      const months = Math.round(days / 30);
      for (let i = months - 1; i >= 0; i -= 1) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const e = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
        out.push({ label: d.toLocaleDateString('en-ZA', { month: 'short' }), start: d.getTime(), end: Math.min(e.getTime(), now.getTime()) });
      }
    }
    return out;
  }, [days, now]);
  const within = (iso: string | undefined, b: { start: number; end: number }) => Boolean(iso) && new Date(iso!).getTime() >= b.start && new Date(iso!).getTime() < b.end;
  const trend = buckets.map((b) => {
    const done = wos.filter((w) => within(w.completedAt, b));
    return {
      label: b.label,
      values: [wos.filter((w) => within(w.createdAt, b)).length, done.length],
      sla: done.length ? pct(done.filter((w) => workOrderSla(w, now) === 'Met').length, done.length) : 0,
    };
  });

  const teamRows = db.teams
    .filter((t) => !teamId || t.id === teamId)
    .map((t) => {
      const done = completed.filter((w) => w.teamId === t.id);
      const d = done.map((w) => new Date(w.completedAt!).getTime() - new Date(w.createdAt).getTime());
      return {
        team: t,
        completed: done.length,
        sla: pct(done.filter((w) => workOrderSla(w, now) === 'Met').length, done.length),
        avg: d.length ? d.reduce((a, b) => a + b, 0) / d.length : 0,
        hours: done.reduce((s, w) => s + w.labourHours, 0),
      };
    });

  const typeMix = serviceTypes.map((t) => ({ label: t, value: completed.filter((w: WorkOrder) => w.serviceType === t).length })).filter((x) => x.value);
  const revenueByCustomer = Object.values(
    invoices.reduce<Record<string, { label: string; value: number }>>((acc, i) => {
      acc[i.customerId] ??= { label: customerName(db, i.customerId), value: 0 };
      acc[i.customerId]!.value += lineTotals(i.lines, i.vatRate).subtotal;
      return acc;
    }, {}),
  ).sort((a, b) => b.value - a.value);

  const exportSummary = () => {
    downloadCsv(
      `performance-${days}d`,
      ['Team', 'Completed', 'SLA met %', 'Avg completion (hours)', 'Labour hours'],
      teamRows.map((r) => [r.team.name, r.completed, Math.round(r.sla), Math.round(r.avg / 3_600_000), r.hours]),
    );
    logExport('Performance', teamRows.length);
  };

  return (
    <div className="space-y-5">
      <PageHeader section="Intelligence" title="Performance" description="Service, team and commercial performance calculated from your work orders, invoices and payments." actions={<Button icon={Download} onClick={exportSummary}>Export</Button>} />

      <Panel bodyClassName="pt-4">
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="Period" htmlFor="pf-period">
            <Select id="pf-period" value={String(days)} onChange={(e) => setDays(Number(e.target.value))}>
              {periods.map((p) => (
                <option key={p.days} value={p.days}>
                  {p.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Customer" htmlFor="pf-customer">
            <Select id="pf-customer" value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
              <option value="">All customers</option>
              {db.customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Team" htmlFor="pf-team">
            <Select id="pf-team" value={teamId} onChange={(e) => setTeamId(e.target.value)}>
              <option value="">All teams</option>
              {db.teams.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </Select>
          </Field>
        </div>
      </Panel>

      <StatGrid>
        <KpiCard icon={CircleCheck} label="Work Orders Completed" value={completed.length} hint={`${created.length} created in period`} />
        <KpiCard icon={ShieldCheck} label="SLA Compliance" value={`${Math.round(pct(met.length, completed.length))}%`} hint={`${met.length} of ${completed.length} met`} />
        <KpiCard icon={Gauge} label="First-Time Fix Rate" value={`${Math.round(pct(firstFix.length, completed.length))}%`} hint="No recorded revisit" />
        <KpiCard icon={Clock} label="Average Completion Time" value={avgDuration ? formatDuration(avgDuration) : '—'} hint="Created → completed" />
        <KpiCard icon={CircleDollarSign} label="Invoiced" value={formatMoneyShort(invoiced)} hint="Excl. VAT, issued in period" />
        <KpiCard icon={Wallet} label="Collection Rate" value={`${Math.round(pct(collected, invoicedGross))}%`} hint="Of invoices issued in period" />
      </StatGrid>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_22.5rem]">
        <Panel title="Throughput & SLA" description={days <= 30 ? 'Weekly' : 'Monthly'}>
          <BarChart data={trend.map(({ label, values }) => ({ label, values }))} series={['Created', 'Completed']} line={{ label: 'SLA met (%)', values: trend.map((t) => t.sla) }} lineFormat={(v) => `${Math.round(v)}%`} />
        </Panel>
        <Panel title="Completed by Service Type">
          {typeMix.length ? <Donut segments={typeMix} centerValue={completed.length} centerLabel="Completed" size={132} /> : <p className="py-6 text-center text-sm text-text-muted">No completed work in this period.</p>}
        </Panel>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_22.5rem]">
        <Panel title="Team Performance">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[34rem] text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs text-charcoal-600">
                  <th className="py-2.5 font-normal">Team</th>
                  <th className="py-2.5 font-normal">Completed</th>
                  <th className="py-2.5 font-normal">SLA met</th>
                  <th className="py-2.5 font-normal">Avg completion</th>
                  <th className="py-2.5 text-right font-normal">Labour hours</th>
                </tr>
              </thead>
              <tbody>
                {teamRows.map((r) => (
                  <tr key={r.team.id} className="border-b border-border/70">
                    <td className="py-3 font-medium">{r.team.name}</td>
                    <td className="py-3">{r.completed}</td>
                    <td className="py-3">{r.completed ? `${Math.round(r.sla)}%` : '—'}</td>
                    <td className="py-3">{r.avg ? formatDuration(r.avg) : '—'}</td>
                    <td className="py-3 text-right tabular-nums">{r.hours}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
        <Panel title="Invoiced by Customer" description="Excl. VAT">
          <HBarList items={revenueByCustomer} format={formatMoneyShort} />
        </Panel>
      </div>
      <p className="px-1 text-xs text-text-muted">All figures are calculated live from the demonstration records currently stored in this browser. The demo has a short history, so longer periods show fewer data points.</p>
    </div>
  );
}
