/**
 * Derived values. Nothing computed here is stored: KPIs, totals, stock, SLA state and
 * alerts always reflect the current records.
 */
import type {
  Agreement,
  Database,
  ID,
  Invoice,
  LineItem,
  PermissionKey,
  ServiceRequest,
  WorkOrder,
} from './types';

/* ------------------------------------------------------------------ lookups */

export const byId = <T extends { id: ID }>(list: T[], id?: ID) =>
  id ? list.find((item) => item.id === id) : undefined;

export const customerName = (db: Database, id?: ID) => byId(db.customers, id)?.name ?? '—';
export const siteName = (db: Database, id?: ID) => byId(db.sites, id)?.name ?? '—';
export const teamName = (db: Database, id?: ID) => byId(db.teams, id)?.name ?? 'Unassigned';
export const userName = (db: Database, id?: ID) => byId(db.users, id)?.name ?? 'Unknown user';

export function currentUser(db: Database) {
  return byId(db.users, db.currentUserId) ?? db.users[0]!;
}

export function currentRole(db: Database) {
  return byId(db.roles, currentUser(db).roleId);
}

/** Mock permission check — a usability aid only, never a substitute for API authorisation. */
export function can(db: Database, permission: PermissionKey) {
  return currentRole(db)?.permissions.includes(permission) ?? false;
}

/* ------------------------------------------------------------------ site scope */

export function inScope(db: Database, siteId?: ID) {
  return db.selectedSiteId === 'all' || siteId === db.selectedSiteId;
}

export function scopedCustomerIds(db: Database) {
  if (db.selectedSiteId === 'all') return null;
  const site = byId(db.sites, db.selectedSiteId);
  return site ? new Set([site.customerId]) : null;
}

/* ------------------------------------------------------------------ money */

export function lineTotals(lines: LineItem[], vatRate: number) {
  const subtotal = lines.reduce((sum, line) => sum + line.quantity * line.unitPrice, 0);
  const vat = Math.round(subtotal * vatRate) / 100;
  return { subtotal, vat, total: subtotal + vat };
}

export type InvoicePaymentStatus =
  | 'Draft'
  | 'Unpaid'
  | 'Partially paid'
  | 'Paid'
  | 'Overdue'
  | 'Void';

export function invoiceSummary(db: Database, invoice: Invoice, now = new Date()) {
  const totals = lineTotals(invoice.lines, invoice.vatRate);
  const paid = db.payments
    .filter((p) => p.invoiceId === invoice.id && p.status === 'Recorded')
    .reduce((sum, p) => sum + p.amount, 0);
  const balance = Math.max(0, Math.round((totals.total - paid) * 100) / 100);
  let status: InvoicePaymentStatus;
  if (invoice.status === 'Void') status = 'Void';
  else if (invoice.status === 'Draft') status = 'Draft';
  else if (balance <= 0.004) status = 'Paid';
  else if (new Date(invoice.dueDate) < now) status = 'Overdue';
  else if (paid > 0) status = 'Partially paid';
  else status = 'Unpaid';
  return { ...totals, paid, balance, status };
}

/* ------------------------------------------------------------------ stock */

export function stockOnHand(db: Database, itemId: ID) {
  return db.movements
    .filter((m) => m.itemId === itemId)
    .reduce((sum, m) => sum + m.quantityChange, 0);
}

export function stockStatus(db: Database, itemId: ID) {
  const item = byId(db.inventory, itemId);
  const onHand = stockOnHand(db, itemId);
  if (onHand <= 0) return { onHand, status: 'Out of stock' as const };
  if (item && onHand <= item.reorderLevel) return { onHand, status: 'Low stock' as const };
  return { onHand, status: 'In stock' as const };
}

/* ------------------------------------------------------------------ work orders */

const doneStatuses = new Set(['Completed', 'Verified', 'Closed']);

export function workOrderProgress(wo: WorkOrder) {
  if (doneStatuses.has(wo.status)) return 100;
  if (wo.tasks.length === 0) return wo.status === 'In Progress' ? 10 : 0;
  return Math.round((wo.tasks.filter((t) => t.done).length / wo.tasks.length) * 100);
}

export const isOpenWorkOrder = (wo: WorkOrder) =>
  !['Completed', 'Verified', 'Closed', 'Cancelled'].includes(wo.status);

export const isOpenRequest = (sr: ServiceRequest) => !['Closed', 'Cancelled'].includes(sr.status);

/* ------------------------------------------------------------------ SLA */

export type SlaState = 'On track' | 'At risk' | 'Breached' | 'Met' | 'Missed';

/** At risk = less than 4 hours (or 20% of a short window) remaining. */
export function slaState(dueAt: string, finishedAt?: string, now = new Date()): SlaState {
  const due = new Date(dueAt).getTime();
  if (finishedAt) return new Date(finishedAt).getTime() <= due ? 'Met' : 'Missed';
  const remaining = due - now.getTime();
  if (remaining < 0) return 'Breached';
  if (remaining < 4 * 3_600_000) return 'At risk';
  return 'On track';
}

export function workOrderSla(wo: WorkOrder, now = new Date()) {
  if (wo.status === 'Cancelled') return 'Met' as SlaState;
  return slaState(wo.dueAt, wo.completedAt, now);
}

export function requestSla(sr: ServiceRequest, db: Database, now = new Date()) {
  if (sr.status === 'Cancelled') return 'Met' as SlaState;
  const wo = byId(db.workOrders, sr.workOrderId);
  const finished = wo?.completedAt ?? (sr.status === 'Closed' ? sr.updatedAt : undefined);
  return slaState(sr.slaDueAt, finished, now);
}

/* ------------------------------------------------------------------ agreements */

export function agreementState(agreement: Agreement, now = new Date()) {
  if (agreement.status !== 'Active') return agreement.status;
  const end = new Date(agreement.endDate).getTime();
  if (end < now.getTime()) return 'Expired';
  if (end - now.getTime() < 30 * 86_400_000) return 'Expiring';
  return 'Active';
}

/** The active agreement covering a site that authorises work without a quotation. */
export function authorisingAgreement(db: Database, siteId: ID, now = new Date()) {
  return db.agreements.find(
    (a) =>
      a.status === 'Active' &&
      a.siteIds.includes(siteId) &&
      a.authorisesWorkWithoutQuote &&
      new Date(a.endDate) >= now &&
      new Date(a.startDate) <= now,
  );
}

export function activeAgreementForSite(db: Database, siteId: ID, now = new Date()) {
  return db.agreements.find(
    (a) => a.status === 'Active' && a.siteIds.includes(siteId) && new Date(a.endDate) >= now,
  );
}

/* ------------------------------------------------------------------ dispatch conflicts */

export function scheduleConflicts(
  db: Database,
  teamId: ID | undefined,
  start: string | undefined,
  end: string | undefined,
  excludeWorkOrderId?: ID,
) {
  const warnings: string[] = [];
  if (!teamId || !start || !end) return warnings;
  const s = new Date(start).getTime();
  const e = new Date(end).getTime();
  if (e <= s) warnings.push('The end time is before the start time.');
  const team = byId(db.teams, teamId);
  if (team?.status === 'Off Duty') warnings.push(`${team.name} is marked Off Duty.`);
  for (const wo of db.workOrders) {
    if (wo.id === excludeWorkOrderId || wo.teamId !== teamId || !isOpenWorkOrder(wo)) continue;
    if (!wo.scheduledStart || !wo.scheduledEnd) continue;
    const ws = new Date(wo.scheduledStart).getTime();
    const we = new Date(wo.scheduledEnd).getTime();
    if (ws < e && s < we) warnings.push(`${team?.name ?? 'Team'} is already booked on ${wo.ref} (${wo.title}).`);
  }
  for (const tech of db.technicians) {
    if (tech.teamId !== teamId) continue;
    if (tech.status === 'On Leave' && (!tech.leaveUntil || new Date(tech.leaveUntil).getTime() > s)) {
      warnings.push(`${tech.name} is on leave during this window.`);
    }
  }
  return warnings;
}

/* ------------------------------------------------------------------ trial */

export function trialDaysLeft(db: Database, now = new Date()) {
  return Math.max(0, Math.ceil((new Date(db.subscription.trialEndsAt).getTime() - now.getTime()) / 86_400_000));
}

/* ------------------------------------------------------------------ alerts */

export interface Alert {
  id: string;
  tone: 'danger' | 'warning' | 'info';
  title: string;
  detail: string;
  href: string;
}

/** Notifications derived from the data (no push infrastructure exists yet). */
export function deriveAlerts(db: Database, now = new Date()): Alert[] {
  const alerts: Alert[] = [];
  for (const wo of db.workOrders) {
    if (!isOpenWorkOrder(wo) || !inScope(db, wo.siteId)) continue;
    const state = workOrderSla(wo, now);
    if (state === 'Breached' || state === 'At risk') {
      alerts.push({
        id: `sla-${wo.id}-${state}`,
        tone: state === 'Breached' ? 'danger' : 'warning',
        title: `${wo.ref} ${state === 'Breached' ? 'has breached its SLA' : 'is at risk of breaching SLA'}`,
        detail: `${siteName(db, wo.siteId)} · ${wo.title}`,
        href: `/work-orders?open=${wo.id}`,
      });
    }
  }
  for (const sr of db.requests) {
    if (sr.status === 'New' && inScope(db, sr.siteId)) {
      alerts.push({
        id: `new-${sr.id}`,
        tone: 'info',
        title: `New request ${sr.ref}`,
        detail: `${siteName(db, sr.siteId)} · ${sr.title}`,
        href: `/service-requests?open=${sr.id}`,
      });
    }
  }
  for (const item of db.inventory) {
    if (item.archived) continue;
    const { status } = stockStatus(db, item.id);
    if (status !== 'In stock') {
      alerts.push({
        id: `stock-${item.id}-${status}`,
        tone: status === 'Out of stock' ? 'danger' : 'warning',
        title: `${item.name}: ${status.toLowerCase()}`,
        detail: `${item.sku} · reorder level ${item.reorderLevel}`,
        href: `/inventory-spare-parts?open=${item.id}`,
      });
    }
  }
  for (const invoice of db.invoices) {
    if (invoiceSummary(db, invoice, now).status === 'Overdue') {
      alerts.push({
        id: `overdue-${invoice.id}`,
        tone: 'danger',
        title: `${invoice.ref} is overdue`,
        detail: customerName(db, invoice.customerId),
        href: `/invoices-payments?open=${invoice.id}`,
      });
    }
  }
  return alerts;
}

/* ------------------------------------------------------------------ ranges */

export function withinDays(iso: string | undefined, days: number, now = new Date()) {
  if (!iso) return false;
  const t = new Date(iso).getTime();
  return t >= now.getTime() - days * 86_400_000 && t <= now.getTime();
}
