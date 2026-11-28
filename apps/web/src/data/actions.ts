'use client';

/**
 * Data service: every create/update/workflow action the UI can perform.
 *
 * Each function validates business rules, applies the change through `commit()` and logs
 * an Activity entry. Errors are thrown as `ActionError` with a user-facing message; the
 * UI shows them in a toast. Replace the bodies with API calls when the backend is ready —
 * the signatures are the contract the pages depend on.
 */
import {
  authorisingAgreement,
  activeAgreementForSite,
  byId,
  can,
  invoiceSummary,
  isOpenWorkOrder,
  lineTotals,
  stockOnHand,
} from './selectors';
import { commit, nextRef, readDatabase, resetDemoData, uid } from './store';
import type {
  Agreement,
  Certification,
  ComplianceItem,
  Customer,
  Database,
  Equipment,
  ID,
  InventoryItem,
  Invoice,
  LineItem,
  MovementType,
  NotificationPreference,
  OrganisationSettings,
  Payment,
  PermissionKey,
  Priority,
  Quotation,
  Role,
  SavedReport,
  SecuritySettings,
  ServiceProvider,
  ServiceRequest,
  Site,
  SlaRule,
  StockMovement,
  Team,
  Technician,
  User,
  WorkOrder,
  WorkOrderStatus,
  Workshop,
} from './types';

export class ActionError extends Error {}

const now = () => new Date().toISOString();
const fail = (message: string): never => {
  throw new ActionError(message);
};

function guard(permission: PermissionKey) {
  if (!can(readDatabase(), permission)) {
    fail('Your role does not allow this action. Ask an owner or administrator.');
  }
}

function find<T extends { id: ID }>(list: T[], id: ID, label: string): T {
  return byId(list, id) ?? fail(`${label} not found. It may have been removed.`);
}

function touch<T extends { updatedAt: string }>(record: T, patch: Partial<T>) {
  Object.assign(record, patch, { updatedAt: now() });
  return record;
}

const stamp = () => {
  const at = now();
  return { createdAt: at, updatedAt: at };
};

function slaHoursFor(db: Database, priority: Priority) {
  return (
    db.slaRules.find((r) => r.active && r.priority === priority)?.resolutionHours ??
    db.organisation.defaultSlaHours
  );
}

const workflowOn = (db: Database, id: string) =>
  db.workflowRules.find((r) => r.id === id)?.enabled ?? false;

/* ==================================================================== demo controls */

export function resetDemo() {
  resetDemoData();
}

/** Switches which fictional demo user is signed in. Not authentication. */
export function switchDemoUser(userId: ID) {
  commit((db) => {
    const user = find(db.users, userId, 'User');
    if (user.status !== 'Active') fail('Only active users can be selected.');
    db.currentUserId = userId;
  });
}

export function selectSite(siteId: ID | 'all') {
  commit((db) => {
    db.selectedSiteId = siteId;
  });
}

export function markNotificationsRead(ids: string[]) {
  commit((db) => {
    db.readNotificationIds = Array.from(new Set([...db.readNotificationIds, ...ids])).slice(-500);
  });
}

/* ==================================================================== customers & sites */

export type CustomerInput = Omit<Customer, 'id' | 'createdAt' | 'updatedAt'>;

export function saveCustomer(input: CustomerInput, id?: ID) {
  guard('commercial.manage');
  return commit(
    (db) => {
      if (db.customers.some((c) => c.code === input.code && c.id !== id)) {
        fail(`Customer code ${input.code} is already used.`);
      }
      if (id) return touch(find(db.customers, id, 'Customer'), input);
      const record: Customer = { id: uid('cus'), ...stamp(), ...input };
      db.customers.push(record);
      return record;
    },
    (c) => ({ action: id ? 'Updated' : 'Created', entity: 'Customer', entityId: c.id, ref: c.code, summary: c.name }),
  );
}

function customerLinks(db: Database, customerId: ID) {
  return (
    db.requests.filter((r) => r.customerId === customerId).length +
    db.workOrders.filter((w) => w.customerId === customerId).length +
    db.quotations.filter((q) => q.customerId === customerId).length +
    db.invoices.filter((i) => i.customerId === customerId).length +
    db.agreements.filter((a) => a.customerId === customerId).length
  );
}

export function deleteCustomer(id: ID) {
  guard('commercial.manage');
  commit(
    (db) => {
      const customer = find(db.customers, id, 'Customer');
      if (customerLinks(db, id) > 0) {
        fail(`${customer.name} has linked records. Set the status to Inactive instead.`);
      }
      db.customers = db.customers.filter((c) => c.id !== id);
      db.sites = db.sites.filter((s) => s.customerId !== id);
      return customer;
    },
    (c) => ({ action: 'Deleted', entity: 'Customer', ref: c.code, summary: c.name }),
  );
}

export type SiteInput = Omit<Site, 'id' | 'createdAt' | 'updatedAt'>;

export function saveSite(input: SiteInput, id?: ID) {
  guard('settings.manage');
  return commit(
    (db) => {
      if (id) return touch(find(db.sites, id, 'Site'), input);
      const record: Site = { id: uid('site'), ...stamp(), ...input };
      db.sites.push(record);
      return record;
    },
    (s) => ({ action: id ? 'Updated' : 'Created', entity: 'Site', entityId: s.id, ref: s.code, summary: s.name }),
  );
}

export function deleteSite(id: ID) {
  guard('settings.manage');
  commit(
    (db) => {
      const site = find(db.sites, id, 'Site');
      const used =
        db.requests.some((r) => r.siteId === id) ||
        db.workOrders.some((w) => w.siteId === id) ||
        db.equipment.some((e) => e.siteId === id);
      if (used) fail(`${site.name} has linked records. Deactivate it instead.`);
      db.sites = db.sites.filter((s) => s.id !== id);
      if (db.selectedSiteId === id) db.selectedSiteId = 'all';
      return site;
    },
    (s) => ({ action: 'Deleted', entity: 'Site', ref: s.code, summary: s.name }),
  );
}

/* ==================================================================== service requests */

export type RequestInput = Pick<
  ServiceRequest,
  'title' | 'description' | 'siteId' | 'equipmentId' | 'serviceType' | 'priority' | 'channel' | 'reportedBy'
>;

export function saveRequest(input: RequestInput, id?: ID) {
  guard('requests.manage');
  return commit(
    (db) => {
      const site = find(db.sites, input.siteId, 'Site');
      if (id) {
        const request = find(db.requests, id, 'Request');
        if (!['New', 'Triage', 'Assessment'].includes(request.status)) {
          fail('Only requests that are New, in Triage or Assessment can be edited.');
        }
        return touch(request, { ...input, customerId: site.customerId });
      }
      const created = now();
      const record: ServiceRequest = {
        id: uid('sr'),
        ...stamp(),
        ref: nextRef(db, 'SR'),
        ...input,
        customerId: site.customerId,
        status: 'New',
        slaDueAt: new Date(Date.now() + slaHoursFor(db, input.priority) * 3_600_000).toISOString(),
        agreementId: activeAgreementForSite(db, input.siteId)?.id,
      };
      record.createdAt = created;
      db.requests.unshift(record);
      return record;
    },
    (r) => ({ action: id ? 'Updated' : 'Created', entity: 'Service request', entityId: r.id, ref: r.ref, summary: r.title }),
  );
}

export function advanceRequest(id: ID, status: 'Triage' | 'Assessment') {
  guard('requests.manage');
  commit(
    (db) => {
      const request = find(db.requests, id, 'Request');
      const allowed = { Triage: ['New'], Assessment: ['New', 'Triage'] }[status];
      if (!allowed.includes(request.status)) fail(`Cannot move a ${request.status} request to ${status}.`);
      touch(request, { status });
      return request;
    },
    (r) => ({ action: `Moved to ${status}`, entity: 'Service request', entityId: r.id, ref: r.ref, summary: r.title }),
  );
}

export function cancelRequest(id: ID, reason: string) {
  guard('requests.manage');
  commit(
    (db) => {
      const request = find(db.requests, id, 'Request');
      if (!reason.trim()) fail('A cancellation reason is required.');
      const wo = byId(db.workOrders, request.workOrderId);
      if (wo && isOpenWorkOrder(wo) && wo.status !== 'Draft') {
        fail(`Cancel or close ${wo.ref} first.`);
      }
      touch(request, { status: 'Cancelled', cancelReason: reason });
      return request;
    },
    (r) => ({ action: 'Cancelled', entity: 'Service request', entityId: r.id, ref: r.ref, summary: reason }),
  );
}

export function deleteRequest(id: ID) {
  guard('requests.manage');
  commit(
    (db) => {
      const request = find(db.requests, id, 'Request');
      if (request.status !== 'New' || request.quotationId || request.workOrderId) {
        fail('Only new requests without a quotation or work order can be deleted. Cancel it instead.');
      }
      db.requests = db.requests.filter((r) => r.id !== id);
      return request;
    },
    (r) => ({ action: 'Deleted', entity: 'Service request', ref: r.ref, summary: r.title }),
  );
}

/** Creates a draft quotation for the request and moves it to Awaiting Quotation. */
export function quoteRequest(id: ID) {
  guard('commercial.manage');
  return commit(
    (db) => {
      const request = find(db.requests, id, 'Request');
      if (request.quotationId) fail('This request already has a quotation.');
      if (!['New', 'Triage', 'Assessment'].includes(request.status)) {
        fail(`A ${request.status} request cannot be quoted.`);
      }
      const quotation: Quotation = {
        id: uid('qt'),
        ...stamp(),
        ref: nextRef(db, 'QT'),
        title: request.title,
        customerId: request.customerId,
        siteId: request.siteId,
        requestId: request.id,
        status: 'Draft',
        validUntil: new Date(Date.now() + 30 * 86_400_000).toISOString(),
        lines: [],
        notes: '',
      };
      db.quotations.unshift(quotation);
      touch(request, { status: 'Awaiting Quotation', quotationId: quotation.id });
      return quotation;
    },
    (q) => ({ action: 'Created', entity: 'Quotation', entityId: q.id, ref: q.ref, summary: `Quotation drafted for ${q.title}` }),
  );
}

function createWorkOrderFromRequest(
  db: Database,
  request: ServiceRequest,
  status: WorkOrderStatus,
  extra: Partial<WorkOrder> = {},
) {
  const wo: WorkOrder = {
    id: uid('wo'),
    ...stamp(),
    ref: nextRef(db, 'WO'),
    title: request.title,
    description: request.description,
    requestId: request.id,
    customerId: request.customerId,
    siteId: request.siteId,
    equipmentId: request.equipmentId,
    serviceType: request.serviceType,
    priority: request.priority,
    status,
    dueAt: request.slaDueAt,
    labourHours: 0,
    tasks: [],
    parts: [],
    notes: [],
    ...extra,
  };
  db.workOrders.unshift(wo);
  touch(request, { status: 'Approved', workOrderId: wo.id });
  return wo;
}

/**
 * Approves a request for work: allowed when an active agreement covering the site
 * authorises work without a quotation, or when its quotation has been accepted.
 */
export function approveRequest(id: ID) {
  guard('workorders.manage');
  return commit(
    (db) => {
      const request = find(db.requests, id, 'Request');
      if (request.workOrderId) fail('This request already has a work order.');
      if (['Closed', 'Cancelled'].includes(request.status)) fail(`The request is ${request.status}.`);
      const quotation = byId(db.quotations, request.quotationId);
      const agreement = workflowOn(db, 'wf_1') ? authorisingAgreement(db, request.siteId) : undefined;
      if (quotation?.status !== 'Accepted' && !agreement) {
        fail('Approval needs an accepted quotation or an active agreement that authorises work for this site.');
      }
      return createWorkOrderFromRequest(db, request, 'Approved', {
        agreementId: agreement?.id,
        quotationId: quotation?.status === 'Accepted' ? quotation.id : undefined,
      });
    },
    (wo) => ({ action: 'Approved', entity: 'Work order', entityId: wo.id, ref: wo.ref, summary: `Work order created from request` }),
  );
}

/* ==================================================================== work orders */

export type WorkOrderInput = Pick<
  WorkOrder,
  'title' | 'description' | 'siteId' | 'equipmentId' | 'serviceType' | 'priority' | 'dueAt' | 'workshopId' | 'providerId'
>;

export function saveWorkOrder(input: WorkOrderInput, id?: ID) {
  guard('workorders.manage');
  return commit(
    (db) => {
      const site = find(db.sites, input.siteId, 'Site');
      if (id) {
        const wo = find(db.workOrders, id, 'Work order');
        if (['Closed', 'Cancelled'].includes(wo.status)) fail(`A ${wo.status} work order cannot be edited.`);
        return touch(wo, { ...input, customerId: site.customerId });
      }
      const agreement = workflowOn(db, 'wf_1') ? authorisingAgreement(db, input.siteId) : undefined;
      const record: WorkOrder = {
        id: uid('wo'),
        ...stamp(),
        ref: nextRef(db, 'WO'),
        ...input,
        customerId: site.customerId,
        agreementId: agreement?.id,
        status: 'Draft',
        labourHours: 0,
        tasks: [],
        parts: [],
        notes: [],
      };
      db.workOrders.unshift(record);
      return record;
    },
    (w) => ({ action: id ? 'Updated' : 'Created', entity: 'Work order', entityId: w.id, ref: w.ref, summary: w.title }),
  );
}

export function deleteWorkOrder(id: ID) {
  guard('workorders.manage');
  commit(
    (db) => {
      const wo = find(db.workOrders, id, 'Work order');
      if (wo.status !== 'Draft' || wo.parts.length) fail('Only draft work orders with no parts issued can be deleted.');
      db.workOrders = db.workOrders.filter((w) => w.id !== id);
      const request = byId(db.requests, wo.requestId);
      if (request) touch(request, { workOrderId: undefined, status: 'Assessment' });
      return wo;
    },
    (w) => ({ action: 'Deleted', entity: 'Work order', ref: w.ref, summary: w.title }),
  );
}

const transitions: Record<string, WorkOrderStatus[]> = {
  approve: ['Draft'],
  start: ['Scheduled', 'Approved'],
  awaitParts: ['In Progress'],
  awaitApproval: ['In Progress', 'Scheduled', 'Approved'],
  resume: ['Awaiting Parts', 'Awaiting Approval'],
  complete: ['In Progress'],
  verify: ['Completed'],
  close: ['Verified', 'Completed'],
};

const transitionTarget: Record<keyof typeof transitions, WorkOrderStatus> = {
  approve: 'Approved',
  start: 'In Progress',
  awaitParts: 'Awaiting Parts',
  awaitApproval: 'Awaiting Approval',
  resume: 'In Progress',
  complete: 'Completed',
  verify: 'Verified',
  close: 'Closed',
};

export type WorkOrderTransition = keyof typeof transitions;

export function canTransition(wo: WorkOrder, transition: WorkOrderTransition) {
  return transitions[transition]!.includes(wo.status);
}

export function transitionWorkOrder(id: ID, transition: WorkOrderTransition) {
  guard('workorders.manage');
  commit(
    (db) => {
      const wo = find(db.workOrders, id, 'Work order');
      if (!canTransition(wo, transition)) fail(`A ${wo.status} work order cannot do that.`);
      const target = transitionTarget[transition];
      const request = byId(db.requests, wo.requestId);
      const at = now();
      if (transition === 'approve') {
        const authorised = wo.quotationId || authorisingAgreement(db, wo.siteId);
        if (!authorised && !can(db, 'commercial.manage')) {
          fail('Work without an accepted quotation or agreement needs commercial approval.');
        }
      }
      if (transition === 'start' && !wo.teamId && !wo.providerId) fail('Assign a team or service provider first.');
      if (transition === 'complete') {
        if (wo.tasks.some((t) => !t.done)) fail('Complete every checklist task first.');
        if (workflowOn(db, 'wf_6') && !wo.notes.some((n) => n.kind === 'Evidence')) {
          fail('Add an evidence note before completing (workflow rule).');
        }
        wo.completedAt = at;
        const team = byId(db.teams, wo.teamId);
        if (team) touch(team, { status: 'Available', lastReportedAt: at });
      }
      if (transition === 'verify') wo.verifiedAt = at;
      if (transition === 'close') {
        if (wo.status === 'Completed' && workflowOn(db, 'wf_3')) fail('Verify the work before closing it.');
        wo.closedAt = at;
        if (request && workflowOn(db, 'wf_4')) touch(request, { status: 'Closed' });
      }
      if (transition === 'start' && request) touch(request, { status: 'In Progress' });
      if (transition === 'start') {
        const team = byId(db.teams, wo.teamId);
        if (team) touch(team, { status: 'On Site', lastKnownSiteId: wo.siteId, lastReportedAt: at });
      }
      touch(wo, { status: target });
      return { wo, target };
    },
    ({ wo, target }) => ({ action: `Status → ${target}`, entity: 'Work order', entityId: wo.id, ref: wo.ref, summary: wo.title }),
  );
}

export function cancelWorkOrder(id: ID, reason: string) {
  guard('workorders.manage');
  commit(
    (db) => {
      const wo = find(db.workOrders, id, 'Work order');
      if (!reason.trim()) fail('A reason is required.');
      if (!isOpenWorkOrder(wo)) fail(`A ${wo.status} work order cannot be cancelled.`);
      touch(wo, { status: 'Cancelled' });
      wo.notes.unshift({ id: uid('note'), at: now(), authorId: db.currentUserId, kind: 'Note', text: `Cancelled: ${reason}` });
      return wo;
    },
    (w) => ({ action: 'Cancelled', entity: 'Work order', entityId: w.id, ref: w.ref, summary: reason }),
  );
}

export function scheduleWorkOrder(id: ID, input: { teamId: ID; start: string; end: string }) {
  guard('dispatch.manage');
  commit(
    (db) => {
      const wo = find(db.workOrders, id, 'Work order');
      if (!['Approved', 'Scheduled', 'Awaiting Approval', 'Awaiting Parts'].includes(wo.status)) {
        fail(`A ${wo.status} work order cannot be scheduled. Approve it first.`);
      }
      if (new Date(input.end) <= new Date(input.start)) fail('The end time must be after the start time.');
      find(db.teams, input.teamId, 'Team');
      touch(wo, {
        teamId: input.teamId,
        scheduledStart: input.start,
        scheduledEnd: input.end,
        status: wo.status === 'Approved' ? 'Scheduled' : wo.status,
      });
      const request = byId(db.requests, wo.requestId);
      if (request && request.status === 'Approved') touch(request, { status: 'Scheduled' });
      return wo;
    },
    (w) => ({ action: 'Scheduled', entity: 'Work order', entityId: w.id, ref: w.ref, summary: `Assigned to ${byId(readDatabase().teams, w.teamId)?.name ?? 'team'}` }),
  );
}

export function unscheduleWorkOrder(id: ID) {
  guard('dispatch.manage');
  commit(
    (db) => {
      const wo = find(db.workOrders, id, 'Work order');
      if (wo.status !== 'Scheduled') fail('Only scheduled work can be unscheduled.');
      touch(wo, { status: 'Approved', scheduledStart: undefined, scheduledEnd: undefined, dispatchedAt: undefined });
      return wo;
    },
    (w) => ({ action: 'Unscheduled', entity: 'Work order', entityId: w.id, ref: w.ref, summary: w.title }),
  );
}

export function dispatchWorkOrder(id: ID) {
  guard('dispatch.manage');
  commit(
    (db) => {
      const wo = find(db.workOrders, id, 'Work order');
      if (!wo.teamId || !wo.scheduledStart) fail('Schedule the work order with a team first.');
      if (wo.dispatchedAt) fail('Already dispatched.');
      const at = now();
      touch(wo, { dispatchedAt: at });
      const team = byId(db.teams, wo.teamId);
      if (team) touch(team, { status: 'In Transit', lastReportedAt: at });
      return wo;
    },
    (w) => ({ action: 'Dispatched', entity: 'Work order', entityId: w.id, ref: w.ref, summary: `Team dispatched to ${byId(readDatabase().sites, w.siteId)?.name}` }),
  );
}

export function assignProvider(id: ID, providerId: ID | undefined) {
  guard('workorders.manage');
  commit(
    (db) => {
      const wo = find(db.workOrders, id, 'Work order');
      if (providerId) {
        const provider = find(db.providers, providerId, 'Service provider');
        if (provider.status !== 'Approved') fail(`${provider.name} is not an approved service provider.`);
      }
      touch(wo, { providerId });
      return wo;
    },
    (w) => ({ action: 'Subcontractor updated', entity: 'Work order', entityId: w.id, ref: w.ref, summary: w.title }),
  );
}

export function addTask(id: ID, title: string) {
  guard('workorders.manage');
  commit((db) => {
    const wo = find(db.workOrders, id, 'Work order');
    if (!title.trim()) fail('Enter a task.');
    if (!isOpenWorkOrder(wo)) fail('The work order is no longer open.');
    wo.tasks.push({ id: uid('tsk'), title: title.trim(), done: false });
    touch(wo, {});
  });
}

export function toggleTask(id: ID, taskId: ID) {
  guard('workorders.manage');
  commit(
    (db) => {
      const wo = find(db.workOrders, id, 'Work order');
      if (!isOpenWorkOrder(wo)) fail('The work order is no longer open.');
      const task = find(wo.tasks, taskId, 'Task');
      task.done = !task.done;
      touch(wo, {});
      return { wo, task };
    },
    ({ wo, task }) => ({ action: task.done ? 'Task completed' : 'Task reopened', entity: 'Work order', entityId: wo.id, ref: wo.ref, summary: task.title }),
  );
}

export function removeTask(id: ID, taskId: ID) {
  guard('workorders.manage');
  commit((db) => {
    const wo = find(db.workOrders, id, 'Work order');
    if (!isOpenWorkOrder(wo)) fail('The work order is no longer open.');
    wo.tasks = wo.tasks.filter((t) => t.id !== taskId);
    touch(wo, {});
  });
}

export function addNote(id: ID, kind: 'Note' | 'Evidence', text: string) {
  guard('workorders.manage');
  commit(
    (db) => {
      const wo = find(db.workOrders, id, 'Work order');
      if (!text.trim()) fail('Enter a note.');
      wo.notes.unshift({ id: uid('note'), at: now(), authorId: db.currentUserId, kind, text: text.trim() });
      touch(wo, {});
      return wo;
    },
    (w) => ({ action: `${kind} added`, entity: 'Work order', entityId: w.id, ref: w.ref, summary: text.slice(0, 80) }),
  );
}

export function logLabour(id: ID, hours: number) {
  guard('workorders.manage');
  commit(
    (db) => {
      const wo = find(db.workOrders, id, 'Work order');
      if (!(hours > 0 && hours <= 24)) fail('Enter between 0.5 and 24 hours.');
      touch(wo, { labourHours: Math.round((wo.labourHours + hours) * 10) / 10 });
      return wo;
    },
    (w) => ({ action: 'Labour logged', entity: 'Work order', entityId: w.id, ref: w.ref, summary: `${hours} h` }),
  );
}

/** Issues stock to a work order (ledger Issue movement). */
export function issuePart(workOrderId: ID, itemId: ID, quantity: number) {
  guard('workorders.manage');
  commit(
    (db) => {
      const wo = find(db.workOrders, workOrderId, 'Work order');
      const item = find(db.inventory, itemId, 'Item');
      if (!isOpenWorkOrder(wo)) fail('Parts can only be issued to open work orders.');
      if (!(Number.isInteger(quantity) && quantity > 0)) fail('Enter a whole quantity above zero.');
      const onHand = stockOnHand(db, itemId);
      if (quantity > onHand) fail(`Only ${onHand} ${item.unit} of ${item.name} on hand.`);
      const movement: StockMovement = {
        id: uid('mv'),
        ...stamp(),
        ref: nextRef(db, 'MV'),
        itemId,
        type: 'Issue',
        quantity,
        quantityChange: -quantity,
        at: now(),
        byUserId: db.currentUserId,
        workOrderId,
        reason: `Issued to ${wo.ref}`,
      };
      db.movements.unshift(movement);
      wo.parts.push({ id: uid('part'), itemId, quantity, movementId: movement.id });
      touch(wo, {});
      return { wo, item };
    },
    ({ wo, item }) => ({ action: 'Part issued', entity: 'Work order', entityId: wo.id, ref: wo.ref, summary: `${quantity} × ${item.name}` }),
  );
}

/** Returns an issued part to stock (ledger Return movement). The issue stays in history. */
export function returnPart(workOrderId: ID, partId: ID) {
  guard('workorders.manage');
  commit(
    (db) => {
      const wo = find(db.workOrders, workOrderId, 'Work order');
      const part = find(wo.parts, partId, 'Part');
      if (!isOpenWorkOrder(wo)) fail('Parts can only be returned from open work orders.');
      const item = find(db.inventory, part.itemId, 'Item');
      db.movements.unshift({
        id: uid('mv'),
        ...stamp(),
        ref: nextRef(db, 'MV'),
        itemId: part.itemId,
        type: 'Return',
        quantity: part.quantity,
        quantityChange: part.quantity,
        at: now(),
        byUserId: db.currentUserId,
        workOrderId,
        reason: `Returned unused from ${wo.ref}`,
      });
      wo.parts = wo.parts.filter((p) => p.id !== partId);
      touch(wo, {});
      return { wo, item, part };
    },
    ({ wo, item, part }) => ({ action: 'Part returned', entity: 'Work order', entityId: wo.id, ref: wo.ref, summary: `${part.quantity} × ${item.name}` }),
  );
}

/* ==================================================================== teams & technicians */

export type TeamInput = Pick<Team, 'name' | 'leadId' | 'specialty' | 'vehicle' | 'status'>;

export function saveTeam(input: TeamInput, id?: ID) {
  guard('resources.manage');
  return commit(
    (db) => {
      if (id) return touch(find(db.teams, id, 'Team'), input);
      const record: Team = { id: uid('team'), ...stamp(), ...input };
      db.teams.push(record);
      return record;
    },
    (t) => ({ action: id ? 'Updated' : 'Created', entity: 'Field team', entityId: t.id, ref: t.name, summary: t.specialty }),
  );
}

export function deleteTeam(id: ID) {
  guard('resources.manage');
  commit(
    (db) => {
      const team = find(db.teams, id, 'Team');
      if (db.workOrders.some((w) => w.teamId === id && isOpenWorkOrder(w))) {
        fail(`${team.name} has open work orders. Reassign them first.`);
      }
      db.teams = db.teams.filter((t) => t.id !== id);
      db.technicians.forEach((t) => {
        if (t.teamId === id) t.teamId = undefined;
      });
      return team;
    },
    (t) => ({ action: 'Deleted', entity: 'Field team', ref: t.name, summary: t.specialty }),
  );
}

/** Manually reported position. There is no GPS integration. */
export function reportTeamLocation(id: ID, status: Team['status'], siteId?: ID) {
  guard('dispatch.manage');
  commit(
    (db) => {
      const team = find(db.teams, id, 'Team');
      touch(team, { status, lastKnownSiteId: siteId, lastReportedAt: now() });
      return team;
    },
    (t) => ({ action: 'Status reported', entity: 'Field team', entityId: t.id, ref: t.name, summary: `${status}${siteId ? ` · ${byId(readDatabase().sites, siteId)?.name}` : ''}` }),
  );
}

export type TechnicianInput = Omit<Technician, 'id' | 'createdAt' | 'updatedAt' | 'certifications'>;

export function saveTechnician(input: TechnicianInput, id?: ID) {
  guard('resources.manage');
  return commit(
    (db) => {
      if (db.technicians.some((t) => t.employeeNo === input.employeeNo && t.id !== id)) {
        fail(`Employee number ${input.employeeNo} is already used.`);
      }
      if (id) return touch(find(db.technicians, id, 'Technician'), input);
      const record: Technician = { id: uid('tec'), ...stamp(), ...input, certifications: [] };
      db.technicians.push(record);
      return record;
    },
    (t) => ({ action: id ? 'Updated' : 'Created', entity: 'Technician', entityId: t.id, ref: t.employeeNo, summary: t.name }),
  );
}

export function deleteTechnician(id: ID) {
  guard('resources.manage');
  commit(
    (db) => {
      const tech = find(db.technicians, id, 'Technician');
      if (db.teams.some((t) => t.leadId === id)) fail(`${tech.name} leads a team. Choose a new lead first.`);
      db.technicians = db.technicians.filter((t) => t.id !== id);
      return tech;
    },
    (t) => ({ action: 'Deleted', entity: 'Technician', ref: t.employeeNo, summary: t.name }),
  );
}

export function addCertification(id: ID, cert: Omit<Certification, 'id'>) {
  guard('resources.manage');
  commit(
    (db) => {
      const tech = find(db.technicians, id, 'Technician');
      if (!cert.name.trim() || !cert.expiresAt) fail('Enter the certificate name and expiry date.');
      tech.certifications.push({ id: uid('cert'), ...cert });
      touch(tech, {});
      return tech;
    },
    (t) => ({ action: 'Certification added', entity: 'Technician', entityId: t.id, ref: t.employeeNo, summary: cert.name }),
  );
}

export function removeCertification(id: ID, certId: ID) {
  guard('resources.manage');
  commit(
    (db) => {
      const tech = find(db.technicians, id, 'Technician');
      tech.certifications = tech.certifications.filter((c) => c.id !== certId);
      touch(tech, {});
      return tech;
    },
    (t) => ({ action: 'Certification removed', entity: 'Technician', entityId: t.id, ref: t.employeeNo, summary: t.name }),
  );
}

/* ==================================================================== equipment & workshops */

export type EquipmentInput = Omit<Equipment, 'id' | 'createdAt' | 'updatedAt' | 'customerId'>;

export function saveEquipment(input: EquipmentInput, id?: ID) {
  guard('resources.manage');
  return commit(
    (db) => {
      const site = find(db.sites, input.siteId, 'Site');
      if (db.equipment.some((e) => e.tag === input.tag && e.siteId === input.siteId && e.id !== id)) {
        fail(`Tag ${input.tag} already exists at ${site.name}.`);
      }
      if (id) return touch(find(db.equipment, id, 'Equipment'), { ...input, customerId: site.customerId });
      const record: Equipment = { id: uid('eq'), ...stamp(), ...input, customerId: site.customerId };
      db.equipment.push(record);
      return record;
    },
    (e) => ({ action: id ? 'Updated' : 'Created', entity: 'Equipment', entityId: e.id, ref: e.tag, summary: e.name }),
  );
}

export function deleteEquipment(id: ID) {
  guard('resources.manage');
  commit(
    (db) => {
      const eq = find(db.equipment, id, 'Equipment');
      if (db.workOrders.some((w) => w.equipmentId === id) || db.requests.some((r) => r.equipmentId === id)) {
        fail(`${eq.tag} has service history. Mark it Decommissioned instead.`);
      }
      db.equipment = db.equipment.filter((e) => e.id !== id);
      return eq;
    },
    (e) => ({ action: 'Deleted', entity: 'Equipment', ref: e.tag, summary: e.name }),
  );
}

export type WorkshopInput = Omit<Workshop, 'id' | 'createdAt' | 'updatedAt'>;

export function saveWorkshop(input: WorkshopInput, id?: ID) {
  guard('resources.manage');
  return commit(
    (db) => {
      if (id) return touch(find(db.workshops, id, 'Workshop'), input);
      const record: Workshop = { id: uid('ws'), ...stamp(), ...input };
      db.workshops.push(record);
      return record;
    },
    (w) => ({ action: id ? 'Updated' : 'Created', entity: 'Workshop', entityId: w.id, ref: w.code, summary: w.name }),
  );
}

export function deleteWorkshop(id: ID) {
  guard('resources.manage');
  commit(
    (db) => {
      const ws = find(db.workshops, id, 'Workshop');
      if (db.workOrders.some((w) => w.workshopId === id)) fail(`${ws.name} has work orders. Set it to Closed instead.`);
      db.workshops = db.workshops.filter((w) => w.id !== id);
      return ws;
    },
    (w) => ({ action: 'Deleted', entity: 'Workshop', ref: w.code, summary: w.name }),
  );
}

export function assignToWorkshop(workOrderId: ID, workshopId: ID | undefined) {
  guard('workorders.manage');
  commit(
    (db) => {
      const wo = find(db.workOrders, workOrderId, 'Work order');
      if (!isOpenWorkOrder(wo)) fail('Only open work orders can be moved.');
      touch(wo, { workshopId });
      return wo;
    },
    (w) => ({ action: workshopId ? 'Booked into workshop' : 'Released from workshop', entity: 'Work order', entityId: w.id, ref: w.ref, summary: byId(readDatabase().workshops, workshopId)?.name ?? w.title }),
  );
}

/* ==================================================================== inventory */

export type ItemInput = Omit<InventoryItem, 'id' | 'createdAt' | 'updatedAt' | 'archived'>;

export function saveItem(input: ItemInput, id?: ID) {
  guard('resources.manage');
  return commit(
    (db) => {
      if (db.inventory.some((i) => i.sku === input.sku && i.id !== id)) fail(`SKU ${input.sku} is already used.`);
      if (id) return touch(find(db.inventory, id, 'Item'), input);
      const record: InventoryItem = { id: uid('inv'), ...stamp(), ...input, archived: false };
      db.inventory.push(record);
      return record;
    },
    (i) => ({ action: id ? 'Updated' : 'Created', entity: 'Inventory item', entityId: i.id, ref: i.sku, summary: i.name }),
  );
}

export function setItemArchived(id: ID, archived: boolean) {
  guard('resources.manage');
  commit(
    (db) => {
      const item = find(db.inventory, id, 'Item');
      if (archived && stockOnHand(db, id) !== 0) fail('Adjust stock to zero before archiving.');
      touch(item, { archived });
      return item;
    },
    (i) => ({ action: archived ? 'Archived' : 'Restored', entity: 'Inventory item', entityId: i.id, ref: i.sku, summary: i.name }),
  );
}

export interface MovementInput {
  itemId: ID;
  type: Exclude<MovementType, 'Issue'>;
  quantity: number;
  /** Adjustments only: positive adds, negative removes. */
  direction?: 'in' | 'out';
  fromLocation?: string;
  toLocation?: string;
  reason: string;
}

export function recordMovement(input: MovementInput) {
  guard(input.type === 'Adjustment' ? 'inventory.adjust' : 'resources.manage');
  commit(
    (db) => {
      const item = find(db.inventory, input.itemId, 'Item');
      if (!(Number.isInteger(input.quantity) && input.quantity > 0)) fail('Enter a whole quantity above zero.');
      if (!input.reason.trim()) fail('A reason or reference is required for every stock movement.');
      let change = 0;
      if (input.type === 'Receipt' || input.type === 'Return') change = input.quantity;
      if (input.type === 'Adjustment') change = input.direction === 'out' ? -input.quantity : input.quantity;
      if (input.type === 'Transfer' && (!input.fromLocation || !input.toLocation || input.fromLocation === input.toLocation)) {
        fail('Choose different from and to locations.');
      }
      if (change < 0 && stockOnHand(db, item.id) + change < 0) fail('Stock cannot go below zero.');
      db.movements.unshift({
        id: uid('mv'),
        ...stamp(),
        ref: nextRef(db, 'MV'),
        itemId: item.id,
        type: input.type,
        quantity: input.quantity,
        quantityChange: change,
        at: now(),
        byUserId: db.currentUserId,
        fromLocation: input.fromLocation,
        toLocation: input.toLocation,
        reason: input.reason.trim(),
      });
      return item;
    },
    (i) => ({ action: input.type, entity: 'Stock', entityId: i.id, ref: i.sku, summary: `${input.quantity} ${i.unit} · ${input.reason}` }),
  );
}

/** Corrects a ledger entry with an equal and opposite movement; the original is kept. */
export function reverseMovement(movementId: ID, reason: string) {
  guard('inventory.adjust');
  commit(
    (db) => {
      const movement = find(db.movements, movementId, 'Movement');
      if (movement.reversedById || movement.reversesId) fail('This movement has already been reversed or is a reversal.');
      if (movement.workOrderId) fail('Work order issues are corrected by returning the part on the work order.');
      if (!reason.trim()) fail('A reason is required.');
      if (stockOnHand(db, movement.itemId) - movement.quantityChange < 0) fail('Reversal would make stock negative.');
      const reversal: StockMovement = {
        id: uid('mv'),
        ...stamp(),
        ref: nextRef(db, 'MV'),
        itemId: movement.itemId,
        type: 'Adjustment',
        quantity: movement.quantity,
        quantityChange: -movement.quantityChange,
        at: now(),
        byUserId: db.currentUserId,
        reason: `Reversal of ${movement.ref}: ${reason.trim()}`,
        reversesId: movement.id,
      };
      db.movements.unshift(reversal);
      movement.reversedById = reversal.id;
      return movement;
    },
    (m) => ({ action: 'Reversed', entity: 'Stock', entityId: m.itemId, ref: m.ref, summary: reason }),
  );
}

/* ==================================================================== quotations */

export type QuotationInput = Pick<Quotation, 'title' | 'customerId' | 'siteId' | 'requestId' | 'validUntil' | 'lines' | 'notes'>;

function validateLines(lines: LineItem[]) {
  if (lines.length === 0) fail('Add at least one line item.');
  for (const line of lines) {
    if (!line.description.trim()) fail('Every line needs a description.');
    if (!(line.quantity > 0) || !(line.unitPrice >= 0)) fail('Quantities must be above zero and prices cannot be negative.');
  }
}

export function saveQuotation(input: QuotationInput, id?: ID) {
  guard('commercial.manage');
  return commit(
    (db) => {
      const site = find(db.sites, input.siteId, 'Site');
      if (site.customerId !== input.customerId) fail('The site does not belong to that customer.');
      if (id) {
        const q = find(db.quotations, id, 'Quotation');
        if (q.status !== 'Draft') fail('Only draft quotations can be edited. Duplicate it to revise.');
        return touch(q, input);
      }
      const record: Quotation = { id: uid('qt'), ...stamp(), ref: nextRef(db, 'QT'), status: 'Draft', ...input };
      db.quotations.unshift(record);
      if (input.requestId) {
        const request = byId(db.requests, input.requestId);
        if (request && !request.quotationId) touch(request, { quotationId: record.id, status: 'Awaiting Quotation' });
      }
      return record;
    },
    (q) => ({ action: id ? 'Updated' : 'Created', entity: 'Quotation', entityId: q.id, ref: q.ref, summary: q.title }),
  );
}

export function sendQuotation(id: ID) {
  guard('commercial.manage');
  commit(
    (db) => {
      const q = find(db.quotations, id, 'Quotation');
      if (q.status !== 'Draft') fail('Only drafts can be marked as sent.');
      validateLines(q.lines);
      touch(q, { status: 'Sent', sentAt: now() });
      const request = byId(db.requests, q.requestId);
      if (request) touch(request, { status: 'Awaiting Approval' });
      return q;
    },
    (q) => ({ action: 'Marked as sent', entity: 'Quotation', entityId: q.id, ref: q.ref, summary: 'Recorded as sent to customer (no email delivery in demo)' }),
  );
}

export function decideQuotation(id: ID, decision: 'Accepted' | 'Declined', note: string) {
  guard('commercial.manage');
  return commit(
    (db) => {
      const q = find(db.quotations, id, 'Quotation');
      if (q.status !== 'Sent') fail('Only sent quotations can be accepted or declined.');
      if (decision === 'Accepted' && new Date(q.validUntil) < new Date()) fail('This quotation has expired. Duplicate it to re-quote.');
      touch(q, { status: decision, decidedAt: now(), decisionNote: note });
      const request = byId(db.requests, q.requestId);
      let wo: WorkOrder | undefined;
      if (decision === 'Accepted' && workflowOn(db, 'wf_2')) {
        if (request && !request.workOrderId) {
          wo = createWorkOrderFromRequest(db, request, 'Approved', { quotationId: q.id });
        } else if (!request) {
          wo = {
            id: uid('wo'),
            ...stamp(),
            ref: nextRef(db, 'WO'),
            title: q.title,
            description: q.notes || q.title,
            quotationId: q.id,
            customerId: q.customerId,
            siteId: q.siteId,
            serviceType: 'Repair',
            priority: db.organisation.defaultPriority,
            status: 'Approved',
            dueAt: new Date(Date.now() + db.organisation.defaultSlaHours * 3_600_000).toISOString(),
            labourHours: 0,
            tasks: [],
            parts: [],
            notes: [],
          };
          db.workOrders.unshift(wo);
        }
        if (wo) q.workOrderId = wo.id;
      } else if (decision === 'Accepted' && request) {
        touch(request, { status: 'Approved' });
      }
      if (decision === 'Declined' && request) touch(request, { status: 'Assessment' });
      return { q, wo };
    },
    ({ q, wo }) => ({ action: decision, entity: 'Quotation', entityId: q.id, ref: q.ref, summary: wo ? `${wo.ref} created` : note || q.title }),
  );
}

export function withdrawQuotation(id: ID) {
  guard('commercial.manage');
  commit(
    (db) => {
      const q = find(db.quotations, id, 'Quotation');
      if (!['Draft', 'Sent'].includes(q.status)) fail('Only draft or sent quotations can be withdrawn.');
      touch(q, { status: 'Withdrawn' });
      const request = byId(db.requests, q.requestId);
      if (request && request.quotationId === q.id) touch(request, { quotationId: undefined, status: 'Assessment' });
      return q;
    },
    (q) => ({ action: 'Withdrawn', entity: 'Quotation', entityId: q.id, ref: q.ref, summary: q.title }),
  );
}

export function duplicateQuotation(id: ID) {
  guard('commercial.manage');
  return commit(
    (db) => {
      const source = find(db.quotations, id, 'Quotation');
      const copy: Quotation = {
        ...structuredClone(source),
        id: uid('qt'),
        ...stamp(),
        ref: nextRef(db, 'QT'),
        status: 'Draft',
        requestId: undefined,
        sentAt: undefined,
        decidedAt: undefined,
        decisionNote: undefined,
        workOrderId: undefined,
        validUntil: new Date(Date.now() + 30 * 86_400_000).toISOString(),
        lines: source.lines.map((l) => ({ ...l, id: uid('ln') })),
      };
      db.quotations.unshift(copy);
      return copy;
    },
    (q) => ({ action: 'Duplicated', entity: 'Quotation', entityId: q.id, ref: q.ref, summary: q.title }),
  );
}

export function deleteQuotation(id: ID) {
  guard('commercial.manage');
  commit(
    (db) => {
      const q = find(db.quotations, id, 'Quotation');
      if (q.status !== 'Draft') fail('Only drafts can be deleted. Withdraw a sent quotation instead.');
      db.quotations = db.quotations.filter((x) => x.id !== id);
      const request = byId(db.requests, q.requestId);
      if (request && request.quotationId === id) touch(request, { quotationId: undefined, status: 'Assessment' });
      return q;
    },
    (q) => ({ action: 'Deleted', entity: 'Quotation', ref: q.ref, summary: q.title }),
  );
}

/* ==================================================================== agreements */

export type AgreementInput = Omit<Agreement, 'id' | 'createdAt' | 'updatedAt' | 'ref' | 'status'>;

export function saveAgreement(input: AgreementInput, id?: ID) {
  guard('commercial.manage');
  return commit(
    (db) => {
      if (new Date(input.endDate) <= new Date(input.startDate)) fail('The end date must be after the start date.');
      if (input.siteIds.some((s) => byId(db.sites, s)?.customerId !== input.customerId)) {
        fail('All covered sites must belong to the customer.');
      }
      if (id) {
        const a = find(db.agreements, id, 'Agreement');
        if (['Expired', 'Terminated'].includes(a.status)) fail(`A ${a.status.toLowerCase()} agreement cannot be edited.`);
        return touch(a, input);
      }
      const record: Agreement = { id: uid('sa'), ...stamp(), ref: nextRef(db, 'SA'), status: 'Draft', ...input };
      db.agreements.unshift(record);
      return record;
    },
    (a) => ({ action: id ? 'Updated' : 'Created', entity: 'Service agreement', entityId: a.id, ref: a.ref, summary: a.title }),
  );
}

export function setAgreementStatus(id: ID, status: 'Active' | 'Suspended' | 'Terminated') {
  guard('commercial.manage');
  commit(
    (db) => {
      const a = find(db.agreements, id, 'Agreement');
      const allowed: Record<string, string[]> = {
        Active: ['Draft', 'Suspended'],
        Suspended: ['Active'],
        Terminated: ['Active', 'Suspended', 'Draft'],
      };
      if (!allowed[status]!.includes(a.status)) fail(`A ${a.status} agreement cannot be set to ${status}.`);
      touch(a, { status });
      return a;
    },
    (a) => ({ action: `Status → ${status}`, entity: 'Service agreement', entityId: a.id, ref: a.ref, summary: a.title }),
  );
}

export function renewAgreement(id: ID, months: number) {
  guard('commercial.manage');
  commit(
    (db) => {
      const a = find(db.agreements, id, 'Agreement');
      if (a.status === 'Terminated') fail('Terminated agreements cannot be renewed.');
      const base = new Date(Math.max(new Date(a.endDate).getTime(), Date.now()));
      base.setMonth(base.getMonth() + months);
      touch(a, { endDate: base.toISOString(), status: 'Active' });
      return a;
    },
    (a) => ({ action: 'Renewed', entity: 'Service agreement', entityId: a.id, ref: a.ref, summary: `Extended by ${months} months` }),
  );
}

export function deleteAgreement(id: ID) {
  guard('commercial.manage');
  commit(
    (db) => {
      const a = find(db.agreements, id, 'Agreement');
      if (a.status !== 'Draft') fail('Only draft agreements can be deleted. Terminate an active agreement instead.');
      db.agreements = db.agreements.filter((x) => x.id !== id);
      return a;
    },
    (a) => ({ action: 'Deleted', entity: 'Service agreement', ref: a.ref, summary: a.title }),
  );
}

/* ==================================================================== invoices & payments */

/** Builds draft invoice lines from verified work orders (quotation lines when quoted). */
export function createInvoiceFromWorkOrders(workOrderIds: ID[]) {
  guard('finance.manage');
  return commit(
    (db) => {
      if (workOrderIds.length === 0) fail('Select at least one work order.');
      const wos = workOrderIds.map((id) => find(db.workOrders, id, 'Work order'));
      const customerId = wos[0]!.customerId;
      if (wos.some((w) => w.customerId !== customerId)) fail('All work orders must be for the same customer.');
      for (const wo of wos) {
        if (wo.invoiceId && byId(db.invoices, wo.invoiceId)?.status !== 'Void') fail(`${wo.ref} is already invoiced.`);
        const ready = workflowOn(db, 'wf_3') ? ['Verified', 'Closed'] : ['Completed', 'Verified', 'Closed'];
        if (!ready.includes(wo.status)) fail(`${wo.ref} must be ${workflowOn(db, 'wf_3') ? 'verified' : 'completed'} before invoicing.`);
      }
      const lines: LineItem[] = [];
      for (const wo of wos) {
        const quote = byId(db.quotations, wo.quotationId);
        if (quote?.status === 'Accepted') {
          quote.lines.forEach((l) => lines.push({ ...l, id: uid('ln'), description: `${wo.ref}: ${l.description}` }));
          continue;
        }
        if (wo.labourHours > 0) {
          lines.push({ id: uid('ln'), kind: 'Labour', description: `${wo.ref}: labour`, quantity: wo.labourHours, unitPrice: 585 });
        }
        for (const part of wo.parts) {
          const item = byId(db.inventory, part.itemId);
          lines.push({
            id: uid('ln'),
            kind: 'Parts',
            description: `${wo.ref}: ${item?.name ?? 'Part'}`,
            quantity: part.quantity,
            unitPrice: Math.round((item?.unitCost ?? 0) * 1.12),
          });
        }
      }
      if (lines.length === 0) {
        lines.push({ id: uid('ln'), kind: 'Labour', description: `${wos.map((w) => w.ref).join(', ')}: service`, quantity: 1, unitPrice: 0 });
      }
      const terms = byId(db.customers, customerId)?.paymentTermsDays ?? db.organisation.paymentTermsDays;
      const invoice = {
        id: uid('inv'),
        ...stamp(),
        customerId,
        workOrderIds,
        status: 'Draft' as const,
        dueDate: new Date(Date.now() + terms * 86_400_000).toISOString(),
        lines,
        vatRate: db.organisation.vatRate,
        notes: '',
      };
      db.invoices.unshift(invoice);
      wos.forEach((wo) => (wo.invoiceId = invoice.id));
      return invoice;
    },
    (i) => ({ action: 'Created', entity: 'Invoice', entityId: i.id, ref: 'Draft', summary: `Draft from ${workOrderIds.length} work order(s)` }),
  );
}

export interface InvoiceInput {
  customerId: ID;
  dueDate: string;
  lines: LineItem[];
  notes: string;
}

export function saveInvoice(input: InvoiceInput, id?: ID) {
  guard('finance.manage');
  return commit(
    (db) => {
      find(db.customers, input.customerId, 'Customer');
      if (id) {
        const inv = find(db.invoices, id, 'Invoice');
        if (inv.status !== 'Draft') fail('Issued invoices cannot be edited. Void and re-issue instead.');
        return touch(inv, input);
      }
      const record: Invoice = { id: uid('inv'), ...stamp(), ...input, workOrderIds: [], status: 'Draft', vatRate: db.organisation.vatRate };
      db.invoices.unshift(record);
      return record;
    },
    (i) => ({ action: id ? 'Updated' : 'Created', entity: 'Invoice', entityId: i.id, ref: i.ref ?? 'Draft', summary: customerNameOf(i.customerId) }),
  );
}

const customerNameOf = (id: ID) => byId(readDatabase().customers, id)?.name ?? '';

export function deleteDraftInvoice(id: ID) {
  guard('finance.manage');
  commit(
    (db) => {
      const inv = find(db.invoices, id, 'Invoice');
      if (inv.status !== 'Draft') fail('Issued invoices are never deleted. Void it instead.');
      db.invoices = db.invoices.filter((i) => i.id !== id);
      db.workOrders.forEach((w) => {
        if (w.invoiceId === id) w.invoiceId = undefined;
      });
      return inv;
    },
    (i) => ({ action: 'Deleted draft', entity: 'Invoice', summary: customerNameOf(i.customerId) }),
  );
}

export function issueInvoice(id: ID) {
  guard('finance.manage');
  commit(
    (db) => {
      const inv = find(db.invoices, id, 'Invoice');
      if (inv.status !== 'Draft') fail('Only drafts can be issued.');
      validateLines(inv.lines);
      if (lineTotals(inv.lines, inv.vatRate).total <= 0) fail('The invoice total must be above zero.');
      touch(inv, { status: 'Issued', ref: nextRef(db, db.organisation.invoicePrefix), issueDate: now() });
      return inv;
    },
    (i) => ({ action: 'Issued', entity: 'Invoice', entityId: i.id, ref: i.ref, summary: `Issued to ${customerNameOf(i.customerId)} (no email delivery in demo)` }),
  );
}

export function voidInvoice(id: ID, reason: string) {
  guard('finance.manage');
  commit(
    (db) => {
      const inv = find(db.invoices, id, 'Invoice');
      if (inv.status !== 'Issued') fail('Only issued invoices can be voided.');
      if (!reason.trim()) fail('A reason is required to void an invoice.');
      if (db.payments.some((p) => p.invoiceId === id && p.status === 'Recorded')) {
        fail('Void the recorded payments on this invoice first.');
      }
      touch(inv, { status: 'Void', voidReason: reason.trim(), voidedAt: now() });
      db.workOrders.forEach((w) => {
        if (w.invoiceId === id) w.invoiceId = undefined;
      });
      return inv;
    },
    (i) => ({ action: 'Voided', entity: 'Invoice', entityId: i.id, ref: i.ref, summary: reason }),
  );
}

export function recordPayment(input: Pick<Payment, 'invoiceId' | 'amount' | 'receivedAt' | 'method' | 'reference'>) {
  guard('finance.manage');
  return commit(
    (db) => {
      const inv = find(db.invoices, input.invoiceId, 'Invoice');
      if (inv.status !== 'Issued') fail('Payments can only be recorded against issued invoices.');
      const { balance } = invoiceSummary(db, inv);
      const amount = Math.round(input.amount * 100) / 100;
      if (!(amount > 0)) fail('Enter an amount above zero.');
      if (amount > balance + 0.004) fail(`The amount exceeds the outstanding balance.`);
      if (!input.reference.trim()) fail('A payment reference is required.');
      const payment: Payment = { id: uid('pay'), ...stamp(), ref: nextRef(db, 'PAY'), ...input, amount, status: 'Recorded' };
      db.payments.unshift(payment);
      return { payment, inv };
    },
    ({ payment, inv }) => ({ action: 'Payment recorded', entity: 'Invoice', entityId: inv.id, ref: payment.ref, summary: `${payment.method} against ${inv.ref}` }),
  );
}

export function voidPayment(id: ID, reason: string) {
  guard('finance.manage');
  commit(
    (db) => {
      const payment = find(db.payments, id, 'Payment');
      if (payment.status === 'Void') fail('Already void.');
      if (!reason.trim()) fail('A reason is required.');
      touch(payment, { status: 'Void', voidReason: reason.trim(), voidedAt: now() });
      return payment;
    },
    (p) => ({ action: 'Payment voided', entity: 'Payment', entityId: p.id, ref: p.ref, summary: reason }),
  );
}

/* ==================================================================== service providers */

export type ProviderInput = Omit<ServiceProvider, 'id' | 'createdAt' | 'updatedAt'>;

export function saveProvider(input: ProviderInput, id?: ID) {
  guard('resources.manage');
  return commit(
    (db) => {
      if (input.rating < 0 || input.rating > 5) fail('Rating must be between 0 and 5.');
      if (id) return touch(find(db.providers, id, 'Service provider'), input);
      const record: ServiceProvider = { id: uid('sp'), ...stamp(), ...input };
      db.providers.push(record);
      return record;
    },
    (p) => ({ action: id ? 'Updated' : 'Created', entity: 'Service provider', entityId: p.id, ref: p.name, summary: p.specialty }),
  );
}

export function deleteProvider(id: ID) {
  guard('resources.manage');
  commit(
    (db) => {
      const p = find(db.providers, id, 'Service provider');
      if (db.workOrders.some((w) => w.providerId === id)) fail(`${p.name} is linked to work orders. Suspend it instead.`);
      db.providers = db.providers.filter((x) => x.id !== id);
      return p;
    },
    (p) => ({ action: 'Deleted', entity: 'Service provider', ref: p.name, summary: p.specialty }),
  );
}

/* ==================================================================== SLA & compliance */

export function acknowledgeSla(subjectKey: string, note: string) {
  guard('workorders.manage');
  commit(
    (db) => {
      if (db.slaAcks.some((a) => a.subjectKey === subjectKey && !a.archived)) fail('Already acknowledged.');
      db.slaAcks.unshift({ id: uid('ack'), ...stamp(), subjectKey, userId: db.currentUserId, note, archived: false });
      return subjectKey;
    },
    (key) => ({ action: 'Breach acknowledged', entity: 'SLA', ref: key, summary: note || 'Acknowledged' }),
  );
}

export function archiveSlaAck(id: ID, archived: boolean) {
  guard('workorders.manage');
  commit(
    (db) => {
      const ack = find(db.slaAcks, id, 'Acknowledgement');
      touch(ack, { archived });
      return ack;
    },
    (a) => ({ action: archived ? 'Archived' : 'Restored', entity: 'SLA', ref: a.subjectKey, summary: 'Breach record' }),
  );
}

export type ComplianceInput = Pick<ComplianceItem, 'title' | 'category' | 'siteId' | 'ownerId' | 'dueAt'>;

export function saveCompliance(input: ComplianceInput, id?: ID) {
  guard('settings.manage');
  return commit(
    (db) => {
      if (id) return touch(find(db.compliance, id, 'Compliance item'), input);
      const record: ComplianceItem = { id: uid('cmp'), ...stamp(), ...input, status: 'Open', archived: false };
      db.compliance.unshift(record);
      return record;
    },
    (c) => ({ action: id ? 'Updated' : 'Created', entity: 'Compliance item', entityId: c.id, summary: c.title }),
  );
}

export function completeCompliance(id: ID, done: boolean) {
  guard('settings.manage');
  commit(
    (db) => {
      const item = find(db.compliance, id, 'Compliance item');
      touch(item, { status: done ? 'Completed' : 'Open', completedAt: done ? now() : undefined });
      return item;
    },
    (c) => ({ action: done ? 'Completed' : 'Reopened', entity: 'Compliance item', entityId: c.id, summary: c.title }),
  );
}

export function archiveCompliance(id: ID, archived: boolean) {
  guard('settings.manage');
  commit(
    (db) => {
      const item = find(db.compliance, id, 'Compliance item');
      touch(item, { archived });
      return item;
    },
    (c) => ({ action: archived ? 'Archived' : 'Restored', entity: 'Compliance item', entityId: c.id, summary: c.title }),
  );
}

/* ==================================================================== reports */

export type ReportInput = Pick<SavedReport, 'name' | 'type' | 'periodDays' | 'customerId'>;

export function saveReport(input: ReportInput, id?: ID) {
  guard('reports.manage');
  return commit(
    (db) => {
      if (!input.name.trim()) fail('Name the report.');
      if (id) return touch(find(db.reports, id, 'Report'), input);
      const record: SavedReport = { id: uid('rep'), ...stamp(), ...input, ownerId: db.currentUserId };
      db.reports.unshift(record);
      return record;
    },
    (r) => ({ action: id ? 'Updated' : 'Saved', entity: 'Report', entityId: r.id, summary: r.name }),
  );
}

export function duplicateReport(id: ID) {
  guard('reports.manage');
  return commit(
    (db) => {
      const source = find(db.reports, id, 'Report');
      const copy: SavedReport = { ...source, id: uid('rep'), ...stamp(), name: `${source.name} (copy)`, ownerId: db.currentUserId, lastRunAt: undefined };
      db.reports.unshift(copy);
      return copy;
    },
    (r) => ({ action: 'Duplicated', entity: 'Report', entityId: r.id, summary: r.name }),
  );
}

export function deleteReport(id: ID) {
  guard('reports.manage');
  commit(
    (db) => {
      const r = find(db.reports, id, 'Report');
      db.reports = db.reports.filter((x) => x.id !== id);
      return r;
    },
    (r) => ({ action: 'Deleted', entity: 'Report', summary: r.name }),
  );
}

export function markReportRun(id: ID) {
  commit(
    (db) => {
      const r = find(db.reports, id, 'Report');
      touch(r, { lastRunAt: now() });
      return r;
    },
    (r) => ({ action: 'Ran', entity: 'Report', entityId: r.id, summary: r.name }),
  );
}

export function logExport(entity: string, rows: number) {
  commit(() => undefined, { action: 'Exported CSV', entity, summary: `${rows} rows` });
}

/* ==================================================================== settings */

export function updateOrganisation(patch: Partial<OrganisationSettings>) {
  guard('settings.manage');
  commit(
    (db) => {
      if (patch.vatRate !== undefined && (patch.vatRate < 0 || patch.vatRate > 30)) fail('VAT rate must be between 0 and 30%.');
      Object.assign(db.organisation, patch);
    },
    { action: 'Updated', entity: 'Settings', summary: `Organisation settings: ${Object.keys(patch).join(', ')}` },
  );
}

export type SlaRuleInput = Omit<SlaRule, 'id' | 'createdAt' | 'updatedAt'>;

export function saveSlaRule(input: SlaRuleInput, id?: ID) {
  guard('settings.manage');
  return commit(
    (db) => {
      if (!(input.responseHours > 0 && input.resolutionHours >= input.responseHours)) {
        fail('Resolution time must be at least the response time.');
      }
      if (id) return touch(find(db.slaRules, id, 'SLA rule'), input);
      const record: SlaRule = { id: uid('sla'), ...stamp(), ...input };
      db.slaRules.push(record);
      return record;
    },
    (r) => ({ action: id ? 'Updated' : 'Created', entity: 'SLA rule', entityId: r.id, summary: r.name }),
  );
}

export function deleteSlaRule(id: ID) {
  guard('settings.manage');
  commit(
    (db) => {
      const rule = find(db.slaRules, id, 'SLA rule');
      db.slaRules = db.slaRules.filter((r) => r.id !== id);
      return rule;
    },
    (r) => ({ action: 'Deleted', entity: 'SLA rule', summary: r.name }),
  );
}

export function setWorkflowRule(id: ID, enabled: boolean) {
  guard('settings.manage');
  commit(
    (db) => {
      const rule = find(db.workflowRules, id, 'Workflow');
      touch(rule, { enabled });
      return rule;
    },
    (r) => ({ action: enabled ? 'Enabled' : 'Disabled', entity: 'Workflow', entityId: r.id, summary: r.name }),
  );
}

export function setNotificationPref(id: string, patch: Partial<Pick<NotificationPreference, 'inApp' | 'email'>>) {
  commit(
    (db) => {
      const pref = db.notificationPrefs.find((p) => p.id === id) ?? fail('Preference not found.');
      Object.assign(pref, patch);
      return pref;
    },
    (p) => ({ action: 'Updated', entity: 'Notifications', summary: p.event }),
  );
}

export function updateSecurity(patch: Partial<SecuritySettings>) {
  guard('settings.manage');
  commit(
    (db) => {
      if (patch.passwordMinLength !== undefined && patch.passwordMinLength < 8) fail('Minimum password length is 8.');
      Object.assign(db.security, patch);
    },
    { action: 'Updated', entity: 'Security', summary: Object.keys(patch).join(', ') },
  );
}

export type RoleInput = Pick<Role, 'name' | 'description' | 'permissions'>;

export function saveRole(input: RoleInput, id?: ID) {
  guard('users.manage');
  return commit(
    (db) => {
      if (!input.name.trim()) fail('Name the role.');
      if (id) {
        const role = find(db.roles, id, 'Role');
        if (role.system) fail('System roles cannot be changed. Create a custom role instead.');
        if (role.id === currentRoleId(db)) fail('You cannot change the permissions of your own role.');
        return touch(role, input);
      }
      const record: Role = { id: uid('role'), ...stamp(), ...input, system: false };
      db.roles.push(record);
      return record;
    },
    (r) => ({ action: id ? 'Updated' : 'Created', entity: 'Role', entityId: r.id, summary: r.name }),
  );
}

const currentRoleId = (db: Database) => byId(db.users, db.currentUserId)?.roleId;

export function deleteRole(id: ID) {
  guard('users.manage');
  commit(
    (db) => {
      const role = find(db.roles, id, 'Role');
      if (role.system) fail('System roles cannot be deleted.');
      if (db.users.some((u) => u.roleId === id)) fail('Move users off this role before deleting it.');
      db.roles = db.roles.filter((r) => r.id !== id);
      return role;
    },
    (r) => ({ action: 'Deleted', entity: 'Role', summary: r.name }),
  );
}

export type UserInput = Pick<User, 'name' | 'email' | 'phone' | 'jobTitle' | 'roleId' | 'siteIds'>;

export function saveUser(input: UserInput, id?: ID) {
  guard('users.manage');
  return commit(
    (db) => {
      if (!/^\S+@\S+\.\S+$/.test(input.email)) fail('Enter a valid email address.');
      if (db.users.some((u) => u.email.toLowerCase() === input.email.toLowerCase() && u.id !== id)) {
        fail('A user with that email already exists.');
      }
      const role = find(db.roles, input.roleId, 'Role');
      const actorIsOwner = currentRoleId(db) === 'role_owner';
      if (role.id === 'role_owner' && !actorIsOwner) fail('Only an owner can assign the Owner role.');
      if (id) {
        const user = find(db.users, id, 'User');
        if (id === db.currentUserId && user.roleId !== input.roleId) fail('You cannot change your own role.');
        if (user.roleId === 'role_owner' && !actorIsOwner) fail('Only an owner can edit another owner.');
        return touch(user, input);
      }
      const record: User = { id: uid('u'), ...stamp(), ...input, status: 'Invited' };
      db.users.push(record);
      return record;
    },
    (u) => ({ action: id ? 'Updated' : 'Invited', entity: 'User', entityId: u.id, summary: id ? u.name : `${u.name} invited (no email sent in demo)` }),
  );
}

export function setUserStatus(id: ID, status: User['status']) {
  guard('users.manage');
  commit(
    (db) => {
      const user = find(db.users, id, 'User');
      if (id === db.currentUserId) fail('You cannot change your own access status.');
      if (user.roleId === 'role_owner' && currentRoleId(db) !== 'role_owner') fail('Only an owner can change another owner.');
      const owners = db.users.filter((u) => u.roleId === 'role_owner' && u.status === 'Active');
      if (user.roleId === 'role_owner' && status !== 'Active' && owners.length <= 1) fail('At least one active owner is required.');
      touch(user, { status });
      return user;
    },
    (u) => ({ action: `Access → ${status}`, entity: 'User', entityId: u.id, summary: u.name }),
  );
}

export function removeUser(id: ID) {
  guard('users.manage');
  commit(
    (db) => {
      const user = find(db.users, id, 'User');
      if (user.status !== 'Invited') fail('Only pending invitations can be removed. Suspend active users instead.');
      db.users = db.users.filter((u) => u.id !== id);
      return user;
    },
    (u) => ({ action: 'Invitation revoked', entity: 'User', summary: u.name }),
  );
}

/** Self-service profile update. Role, status and site access are deliberately excluded. */
export function updateMyProfile(patch: Pick<User, 'name' | 'phone' | 'jobTitle'>) {
  commit(
    (db) => {
      if (!patch.name.trim()) fail('Your name is required.');
      const user = find(db.users, db.currentUserId, 'User');
      touch(user, { name: patch.name.trim(), phone: patch.phone, jobTitle: patch.jobTitle });
      return user;
    },
    (u) => ({ action: 'Updated', entity: 'Profile', entityId: u.id, summary: 'Personal details' }),
  );
}
