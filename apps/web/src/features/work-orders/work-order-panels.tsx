'use client';

import {
  Ban,
  CalendarClock,
  CircleCheck,
  Hourglass,
  MoreHorizontal,
  PackageMinus,
  Pencil,
  Play,
  Plus,
  Receipt,
  Send,
  ShieldCheck,
  Trash2,
  Truck,
  Undo2,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { FormDrawer, enumOpts, opts, type FieldDef } from '@/components/ui/form-builder';
import { MenuItem, Popover, Tabs } from '@/components/ui/layout';
import { Drawer, InlineNotice, Modal, useFeedback, useRun } from '@/components/ui/overlay';
import {
  Badge,
  Button,
  Checkbox,
  DatePicker,
  DetailList,
  Field,
  IconButton,
  Input,
  ProgressBar,
  SectionTitle,
  Select,
  StatusBadge,
  Textarea,
} from '@/components/ui/primitives';
import {
  addNote,
  addTask,
  assignProvider,
  canTransition,
  cancelWorkOrder,
  createInvoiceFromWorkOrders,
  deleteWorkOrder,
  dispatchWorkOrder,
  issuePart,
  logLabour,
  removeTask,
  returnPart,
  saveWorkOrder,
  scheduleWorkOrder,
  toggleTask,
  transitionWorkOrder,
  type WorkOrderInput,
} from '@/data/actions';
import { formatDateTime, formatMoney, timeAgo } from '@/data/format';
import {
  byId,
  can,
  customerName,
  isOpenWorkOrder,
  scheduleConflicts,
  siteName,
  stockOnHand,
  teamName,
  userName,
  workOrderProgress,
} from '@/data/selectors';
import { priorities, serviceTypes, type Database, type WorkOrder } from '@/data/types';
import { useNow } from '@/hooks/use-now';
import { ActivityFeed, RecordLink, SlaCell, equipmentOptions, siteOptions, teamOptions } from '../shared';

/* ==================================================================== create / edit */

export function WorkOrderForm({ db, record, onClose }: { db: Database; record?: WorkOrder; onClose: () => void }) {
  const run = useRun();
  const router = useRouter();
  const now = useNow();
  const initial: WorkOrderInput = record
    ? {
        title: record.title,
        description: record.description,
        siteId: record.siteId,
        equipmentId: record.equipmentId,
        serviceType: record.serviceType,
        priority: record.priority,
        dueAt: record.dueAt,
        workshopId: record.workshopId,
        providerId: record.providerId,
      }
    : {
        title: '',
        description: '',
        siteId: db.selectedSiteId !== 'all' ? db.selectedSiteId : '',
        serviceType: 'Repair',
        priority: db.organisation.defaultPriority,
        dueAt: new Date(now.getTime() + db.organisation.defaultSlaHours * 3_600_000).toISOString(),
      };
  const fields = (v: WorkOrderInput): FieldDef<WorkOrderInput>[] => [
    { name: 'title', label: 'Title', required: true, wide: true },
    { name: 'siteId', label: 'Site', type: 'select', required: true, options: siteOptions(db), wide: true },
    { name: 'equipmentId', label: 'Equipment', type: 'select', options: equipmentOptions(db, v.siteId), emptyLabel: 'Not equipment-specific' },
    { name: 'serviceType', label: 'Service type', type: 'select', required: true, options: enumOpts(serviceTypes) },
    { name: 'priority', label: 'Priority', type: 'select', required: true, options: enumOpts(priorities) },
    { name: 'dueAt', label: 'Due (SLA target)', type: 'datetime', required: true },
    { name: 'workshopId', label: 'Workshop', type: 'select', options: opts(db.workshops, (w) => w.name), emptyLabel: 'On site (no workshop)' },
    { name: 'providerId', label: 'Service provider (subcontractor)', type: 'select', options: opts(db.providers.filter((p) => p.status === 'Approved'), (p) => p.name), emptyLabel: 'None' },
    { name: 'description', label: 'Scope of work', type: 'textarea', wide: true },
  ];
  return (
    <FormDrawer
      open
      onClose={onClose}
      eyebrow="Work order"
      title={record ? `Edit ${record.ref}` : 'New work order'}
      initial={initial}
      fields={fields}
      submitLabel={record ? 'Save changes' : 'Create work order'}
      onSubmit={(values) => {
        const saved = run(() => saveWorkOrder({ ...values, equipmentId: values.equipmentId && byId(db.equipment, values.equipmentId)?.siteId === values.siteId ? values.equipmentId : undefined }, record?.id), record ? 'Work order updated' : (w) => `${w.ref} created as draft`);
        if (saved && !record) router.replace(`/work-orders?open=${saved.id}`, { scroll: false });
        return Boolean(saved) && Boolean(record);
      }}
    />
  );
}

/* ==================================================================== schedule */

export function ScheduleModal({ db, wo, onClose }: { db: Database; wo: WorkOrder; onClose: () => void }) {
  const run = useRun();
  const now = useNow();
  const defaultStart = wo.scheduledStart ?? new Date(Math.ceil(now.getTime() / 3_600_000) * 3_600_000 + 3_600_000).toISOString();
  const [teamId, setTeamId] = useState(wo.teamId ?? '');
  const [start, setStart] = useState(defaultStart);
  const [end, setEnd] = useState(wo.scheduledEnd ?? new Date(new Date(defaultStart).getTime() + 8 * 3_600_000).toISOString());
  const warnings = scheduleConflicts(db, teamId, start, end, wo.id);
  const save = () => {
    if (!teamId) return;
    const ok = run(() => scheduleWorkOrder(wo.id, { teamId, start, end }), `${wo.ref} scheduled`, warnings.length ? 'Saved with scheduling warnings.' : undefined);
    if (ok !== undefined) onClose();
  };
  return (
    <Modal
      open
      onClose={onClose}
      title={`Schedule ${wo.ref}`}
      description={`${wo.title} · ${siteName(db, wo.siteId)}`}
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button variant="primary" onClick={save} disabled={!teamId || !start || !end}>
            {warnings.length ? 'Schedule anyway' : 'Save schedule'}
          </Button>
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Team" htmlFor="sch-team" required className="sm:col-span-2">
          <Select id="sch-team" value={teamId} onChange={(e) => setTeamId(e.target.value)}>
            <option value="">Select a team…</option>
            {teamOptions(db).map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Start" htmlFor="sch-start" required>
          <DatePicker id="sch-start" mode="datetime" clearable={false} value={start} onChange={(v) => setStart(v ?? '')} />
        </Field>
        <Field label="End" htmlFor="sch-end" required>
          <DatePicker id="sch-end" mode="datetime" clearable={false} value={end} onChange={(v) => setEnd(v ?? '')} />
        </Field>
      </div>
      {warnings.length ? (
        <InlineNotice tone="warning" title="Scheduling conflicts" className="mt-4">
          <ul className="list-disc space-y-0.5 pl-4">
            {warnings.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
        </InlineNotice>
      ) : teamId ? (
        <p className="mt-4 text-sm text-brand-800">No conflicts found for this team and window.</p>
      ) : null}
    </Modal>
  );
}

/* ==================================================================== detail drawer */

type TabId = 'overview' | 'tasks' | 'parts' | 'notes' | 'activity';

export function WorkOrderDrawer({ db, wo, onClose, onEdit }: { db: Database; wo: WorkOrder; onClose: () => void; onEdit: () => void }) {
  const [tab, setTab] = useState<TabId>('overview');
  const [scheduling, setScheduling] = useState(false);
  const run = useRun();
  const router = useRouter();
  const { confirm, prompt } = useFeedback();
  const now = useNow();
  const editable = can(db, 'workorders.manage');
  const open = isOpenWorkOrder(wo);
  const progress = workOrderProgress(wo);
  const request = byId(db.requests, wo.requestId);
  const quotation = byId(db.quotations, wo.quotationId);
  const agreement = byId(db.agreements, wo.agreementId);
  const invoice = byId(db.invoices, wo.invoiceId);
  const equipment = byId(db.equipment, wo.equipmentId);

  const transition = (t: Parameters<typeof transitionWorkOrder>[1], label: string) => run(() => transitionWorkOrder(wo.id, t), label);

  // Contextual primary actions for the current lifecycle stage.
  const primary: Array<{ label: string; icon: typeof Play; onClick: () => void; variant?: 'primary' }> = [];
  if (canTransition(wo, 'approve')) primary.push({ label: 'Approve', icon: CircleCheck, onClick: () => transition('approve', `${wo.ref} approved`), variant: 'primary' });
  if (['Approved', 'Scheduled', 'Awaiting Parts', 'Awaiting Approval'].includes(wo.status) && can(db, 'dispatch.manage')) {
    primary.push({ label: wo.scheduledStart ? 'Reschedule' : 'Schedule', icon: CalendarClock, onClick: () => setScheduling(true), variant: wo.status === 'Approved' ? 'primary' : undefined });
  }
  if (wo.status === 'Scheduled' && !wo.dispatchedAt && can(db, 'dispatch.manage')) primary.push({ label: 'Dispatch', icon: Truck, onClick: () => run(() => dispatchWorkOrder(wo.id), `${wo.ref} dispatched`), variant: 'primary' });
  if (canTransition(wo, 'start')) primary.push({ label: 'Start work', icon: Play, onClick: () => transition('start', `${wo.ref} in progress`) });
  if (canTransition(wo, 'resume')) primary.push({ label: 'Resume', icon: Play, onClick: () => transition('resume', `${wo.ref} resumed`), variant: 'primary' });
  if (canTransition(wo, 'complete')) primary.push({ label: 'Complete', icon: CircleCheck, onClick: () => transition('complete', `${wo.ref} completed`), variant: 'primary' });
  if (canTransition(wo, 'verify')) primary.push({ label: 'Verify', icon: ShieldCheck, onClick: () => transition('verify', `${wo.ref} verified`), variant: 'primary' });
  if (wo.status === 'Verified') primary.push({ label: 'Close', icon: CircleCheck, onClick: () => transition('close', `${wo.ref} closed`) });
  if (['Verified', 'Closed', 'Completed'].includes(wo.status) && !invoice && can(db, 'finance.manage')) {
    primary.push({
      label: 'Create invoice',
      icon: Receipt,
      onClick: () => {
        const inv = run(() => createInvoiceFromWorkOrders([wo.id]), 'Draft invoice created');
        if (inv) router.push(`/invoices-payments?open=${inv.id}`);
      },
      variant: wo.status === 'Closed' ? 'primary' : undefined,
    });
  }

  return (
    <>
      <Drawer
        open
        onClose={onClose}
        width="lg"
        eyebrow={`Work order · ${wo.serviceType}`}
        title={`${wo.ref} · ${wo.title}`}
        subtitle={
          <span className="flex flex-wrap items-center gap-2">
            <StatusBadge status={wo.status} />
            <StatusBadge status={wo.priority} />
            <span className="inline-flex items-center gap-1 text-charcoal-700">
              SLA: <SlaCell dueAt={wo.dueAt} finishedAt={wo.completedAt} now={now} />
            </span>
          </span>
        }
        headerExtra={
          <Tabs<TabId>
            value={tab}
            onChange={setTab}
            tabs={[
              { id: 'overview', label: 'Overview' },
              { id: 'tasks', label: 'Checklist', count: wo.tasks.length },
              { id: 'parts', label: 'Parts used', count: wo.parts.length },
              { id: 'notes', label: 'Notes & evidence', count: wo.notes.length },
              { id: 'activity', label: 'Activity' },
            ]}
          />
        }
        footer={
          editable ? (
            <>
              {open || wo.status === 'Draft' ? (
                <Popover
                  align="left"
                  side="top"
                  trigger={({ toggle, open: o, id }) => (
                    <Button icon={MoreHorizontal} onClick={toggle} aria-expanded={o} aria-controls={id} className="mr-auto">
                      More
                    </Button>
                  )}
                >
                  {(close) => (
                    <div role="menu">
                      <MenuItem icon={Pencil} onClick={() => {
                          close();
                          onEdit();
                        }}>
                        Edit details
                      </MenuItem>
                      {canTransition(wo, 'awaitParts') ? (
                        <MenuItem icon={Hourglass} onClick={() => {
                          close();
                          transition('awaitParts', 'Marked as awaiting parts');
                        }}>
                          Awaiting parts
                        </MenuItem>
                      ) : null}
                      {canTransition(wo, 'awaitApproval') ? (
                        <MenuItem icon={Send} onClick={() => {
                          close();
                          transition('awaitApproval', 'Marked as awaiting customer approval');
                        }}>
                          Awaiting customer approval
                        </MenuItem>
                      ) : null}
                      {wo.status === 'Completed' ? (
                        <MenuItem icon={CircleCheck} onClick={() => {
                            close();
                            transition('close', `${wo.ref} closed`);
                          }}
                        >
                          Close without verification
                        </MenuItem>
                      ) : null}
                      <MenuItem
                        icon={Ban}
                        tone="danger"
                        onClick={async () => {
                          close();
                          const reason = await prompt({ title: `Cancel ${wo.ref}?`, message: 'The work order stays on record as Cancelled.', label: 'Reason', confirmLabel: 'Cancel work order', tone: 'danger' });
                          if (reason) run(() => cancelWorkOrder(wo.id, reason), `${wo.ref} cancelled`);
                        }}
                      >
                        Cancel work order
                      </MenuItem>
                      {wo.status === 'Draft' ? (
                        <MenuItem
                          icon={Trash2}
                          tone="danger"
                          onClick={async () => {
                            close();
                            if (await confirm({ title: `Delete ${wo.ref}?`, message: 'Draft work orders can be deleted. This cannot be undone.', confirmLabel: 'Delete', tone: 'danger' })) {
                              if (run(() => deleteWorkOrder(wo.id), `${wo.ref} deleted`) !== undefined) onClose();
                            }
                          }}
                        >
                          Delete draft
                        </MenuItem>
                      ) : null}
                    </div>
                  )}
                </Popover>
              ) : null}
              {primary.map((a) => (
                <Button key={a.label} icon={a.icon} variant={a.variant ?? 'secondary'} onClick={a.onClick}>
                  {a.label}
                </Button>
              ))}
            </>
          ) : (
            <>
              <p className="mr-auto text-xs text-text-muted">Your role can view this work order but not change it.</p>
              {primary
                .filter((a) => a.label === 'Create invoice')
                .map((a) => (
                  <Button key={a.label} icon={a.icon} variant="primary" onClick={a.onClick}>
                    {a.label}
                  </Button>
                ))}
            </>
          )
        }
      >
        {tab === 'overview' ? (
          <div>
            <div className="mb-5">
              <div className="mb-1.5 flex justify-between text-sm">
                <span className="text-charcoal-700">Progress</span>
                <span className="tabular-nums text-charcoal-900">{progress}%</span>
              </div>
              <ProgressBar value={progress} />
            </div>
            <DetailList
              items={[
                ['Customer', customerName(db, wo.customerId)],
                ['Site', siteName(db, wo.siteId)],
                ['Equipment', equipment ? <RecordLink href={`/equipment-repairs?open=${equipment.id}`}>{`${equipment.tag} — ${equipment.name}`}</RecordLink> : 'Not equipment-specific'],
                ['Service request', request ? <RecordLink href={`/service-requests?open=${request.id}`}>{request.ref}</RecordLink> : 'Created directly'],
                ['Authorised by', quotation ? <RecordLink href={`/quotations?open=${quotation.id}`}>{`Quotation ${quotation.ref}`}</RecordLink> : agreement ? <RecordLink href={`/service-agreements?open=${agreement.id}`}>{`Agreement ${agreement.ref}`}</RecordLink> : 'Not yet authorised'],
                ['Team', wo.teamId ? <RecordLink href={`/field-teams?open=${wo.teamId}`}>{teamName(db, wo.teamId)}</RecordLink> : 'Unassigned'],
                ['Scheduled', wo.scheduledStart ? `${formatDateTime(wo.scheduledStart)} – ${formatDateTime(wo.scheduledEnd)}` : 'Not scheduled'],
                ['Dispatched', wo.dispatchedAt ? formatDateTime(wo.dispatchedAt) : '—'],
                ['Due', formatDateTime(wo.dueAt)],
                ['Workshop', wo.workshopId ? <RecordLink href={`/workshops?open=${wo.workshopId}`}>{byId(db.workshops, wo.workshopId)?.name ?? '—'}</RecordLink> : 'On site'],
                ['Labour logged', `${wo.labourHours} h`],
                ['Invoice', invoice ? <RecordLink href={`/invoices-payments?open=${invoice.id}`}>{invoice.ref ?? 'Draft invoice'}</RecordLink> : 'Not invoiced'],
                ['Completed', formatDateTime(wo.completedAt)],
                ['Verified', formatDateTime(wo.verifiedAt)],
              ]}
            />
            {wo.description && wo.description !== wo.title ? (
              <>
                <SectionTitle>Scope</SectionTitle>
                <p className="whitespace-pre-line text-sm text-charcoal-800">{wo.description}</p>
              </>
            ) : null}
            {editable && open ? (
              <>
                <SectionTitle>Labour & subcontractor</SectionTitle>
                <div className="grid gap-4 sm:grid-cols-2">
                  <LabourLogger woId={wo.id} />
                  <Field label="Service provider (subcontractor)" htmlFor="wo-provider">
                    <Select id="wo-provider" value={wo.providerId ?? ''} onChange={(e) => run(() => assignProvider(wo.id, e.target.value || undefined), 'Subcontractor updated')}>
                      <option value="">None</option>
                      {db.providers.map((p) => (
                        <option key={p.id} value={p.id} disabled={p.status !== 'Approved'}>
                          {p.name}
                          {p.status !== 'Approved' ? ` (${p.status})` : ''}
                        </option>
                      ))}
                    </Select>
                  </Field>
                </div>
              </>
            ) : wo.providerId ? (
              <p className="mt-4 text-sm">
                Subcontractor: <RecordLink href={`/service-providers?open=${wo.providerId}`}>{byId(db.providers, wo.providerId)?.name ?? '—'}</RecordLink>
              </p>
            ) : null}
          </div>
        ) : null}

        {tab === 'tasks' ? <TaskList db={db} wo={wo} editable={editable && open} /> : null}
        {tab === 'parts' ? <PartsList db={db} wo={wo} editable={editable && open} /> : null}
        {tab === 'notes' ? <NotesList db={db} wo={wo} editable={editable} /> : null}
        {tab === 'activity' ? <ActivityFeed db={db} entityId={wo.id} limit={30} /> : null}
      </Drawer>
      {scheduling ? <ScheduleModal db={db} wo={wo} onClose={() => setScheduling(false)} /> : null}
    </>
  );
}

function LabourLogger({ woId }: { woId: string }) {
  const run = useRun();
  const [hours, setHours] = useState('');
  return (
    <Field label="Log labour hours" htmlFor="wo-labour">
      <div className="flex gap-2">
        <Input id="wo-labour" type="number" min={0.5} max={24} step={0.5} value={hours} onChange={(e) => setHours(e.target.value)} placeholder="e.g. 4" />
        <Button
          onClick={() => {
            if (run(() => logLabour(woId, Number(hours)), `${hours} h logged`) !== undefined) setHours('');
          }}
          disabled={!hours}
        >
          Log
        </Button>
      </div>
    </Field>
  );
}

function TaskList({ db, wo, editable }: { db: Database; wo: WorkOrder; editable: boolean }) {
  const run = useRun();
  const [title, setTitle] = useState('');
  const done = wo.tasks.filter((t) => t.done).length;
  return (
    <div>
      <p className="mb-3 text-sm text-charcoal-700">
        {done} of {wo.tasks.length} tasks complete. Completing a work order requires every task to be ticked.
      </p>
      {wo.tasks.length === 0 ? <p className="py-4 text-sm text-text-muted">No checklist tasks yet.</p> : null}
      <ul className="divide-y divide-border rounded-xl border border-border">
        {wo.tasks.map((task) => (
          <li key={task.id} className="flex items-center justify-between gap-3 px-3.5 py-2.5">
            <Checkbox checked={task.done} disabled={!editable} onChange={() => run(() => toggleTask(wo.id, task.id))} label={<span className={task.done ? 'text-charcoal-500 line-through' : ''}>{task.title}</span>} />
            {editable ? <IconButton icon={Trash2} label={`Remove ${task.title}`} size="sm" onClick={() => run(() => removeTask(wo.id, task.id), 'Task removed')} /> : null}
          </li>
        ))}
      </ul>
      {editable ? (
        <form
          className="mt-3 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (run(() => addTask(wo.id, title)) !== undefined) setTitle('');
          }}
        >
          <Input aria-label="New task" placeholder="Add a checklist task…" value={title} onChange={(e) => setTitle(e.target.value)} />
          <Button type="submit" icon={Plus} disabled={!title.trim()}>
            Add
          </Button>
        </form>
      ) : null}
      {db.workflowRules.find((r) => r.id === 'wf_6')?.enabled ? <p className="mt-3 text-xs text-text-muted">Workflow rule: an evidence note is also required before completion.</p> : null}
    </div>
  );
}

function PartsList({ db, wo, editable }: { db: Database; wo: WorkOrder; editable: boolean }) {
  const run = useRun();
  const { confirm } = useFeedback();
  const [itemId, setItemId] = useState('');
  const [qty, setQty] = useState('1');
  const total = wo.parts.reduce((sum, p) => sum + p.quantity * (byId(db.inventory, p.itemId)?.unitCost ?? 0), 0);
  return (
    <div>
      <p className="mb-3 text-sm text-charcoal-700">Parts are issued from stock through the inventory ledger. Returning a part posts a return movement; the original issue stays in the history.</p>
      {wo.parts.length === 0 ? <p className="py-4 text-sm text-text-muted">No parts issued to this work order.</p> : null}
      {wo.parts.length ? (
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-charcoal-600">
              <th className="py-2 font-normal">Item</th>
              <th className="py-2 font-normal">Qty</th>
              <th className="py-2 text-right font-normal">Cost</th>
              <th className="py-2" />
            </tr>
          </thead>
          <tbody>
            {wo.parts.map((part) => {
              const item = byId(db.inventory, part.itemId);
              return (
                <tr key={part.id} className="border-t border-border">
                  <td className="py-2.5">
                    <RecordLink href={`/inventory-spare-parts?open=${part.itemId}`}>{item?.name ?? 'Unknown item'}</RecordLink>
                    <p className="text-xs text-text-muted">{item?.sku}</p>
                  </td>
                  <td className="py-2.5">
                    {part.quantity} {item?.unit}
                  </td>
                  <td className="py-2.5 text-right tabular-nums">{formatMoney(part.quantity * (item?.unitCost ?? 0))}</td>
                  <td className="py-2.5 text-right">
                    {editable ? (
                      <Button
                        size="xs"
                        icon={Undo2}
                        onClick={async () => {
                          if (await confirm({ title: 'Return part to stock?', message: `${part.quantity} × ${item?.name} will be returned to stock with a ledger Return entry.`, confirmLabel: 'Return to stock' })) {
                            run(() => returnPart(wo.id, part.id), 'Part returned to stock');
                          }
                        }}
                      >
                        Return
                      </Button>
                    ) : null}
                  </td>
                </tr>
              );
            })}
            <tr className="border-t border-border">
              <td className="py-2.5 font-medium" colSpan={2}>
                Total at cost
              </td>
              <td className="py-2.5 text-right font-medium tabular-nums">{formatMoney(total)}</td>
              <td />
            </tr>
          </tbody>
        </table>
      ) : null}
      {editable ? (
        <div className="mt-4 rounded-xl border border-border p-4">
          <p className="mb-3 text-sm font-medium text-charcoal-900">Issue part from stock</p>
          <div className="grid gap-3 sm:grid-cols-[1fr_6rem_auto] sm:items-end">
            <Field label="Item" htmlFor="part-item">
              <Select id="part-item" value={itemId} onChange={(e) => setItemId(e.target.value)}>
                <option value="">Select an item…</option>
                {db.inventory
                  .filter((i) => !i.archived)
                  .map((i) => {
                    const onHand = stockOnHand(db, i.id);
                    return (
                      <option key={i.id} value={i.id} disabled={onHand <= 0}>
                        {i.sku} — {i.name} ({onHand} {i.unit} on hand)
                      </option>
                    );
                  })}
              </Select>
            </Field>
            <Field label="Qty" htmlFor="part-qty">
              <Input id="part-qty" type="number" min={1} step={1} value={qty} onChange={(e) => setQty(e.target.value)} />
            </Field>
            <Button
              variant="primary"
              icon={PackageMinus}
              disabled={!itemId}
              onClick={() => {
                if (run(() => issuePart(wo.id, itemId, Number(qty)), 'Part issued') !== undefined) {
                  setItemId('');
                  setQty('1');
                }
              }}
            >
              Issue
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function NotesList({ db, wo, editable }: { db: Database; wo: WorkOrder; editable: boolean }) {
  const run = useRun();
  const [kind, setKind] = useState<'Note' | 'Evidence'>('Note');
  const [text, setText] = useState('');
  return (
    <div>
      {editable ? (
        <form
          className="mb-5 rounded-xl border border-border p-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (run(() => addNote(wo.id, kind, text), `${kind} added`) !== undefined) setText('');
          }}
        >
          <div className="flex flex-wrap items-center gap-3">
            <Select aria-label="Note type" value={kind} onChange={(e) => setKind(e.target.value as 'Note' | 'Evidence')} className="w-40">
              <option value="Note">Note</option>
              <option value="Evidence">Evidence</option>
            </Select>
            <p className="text-xs text-text-muted">File attachments need the storage API — describe evidence for now.</p>
          </div>
          <Textarea aria-label="Note text" className="mt-3" value={text} onChange={(e) => setText(e.target.value)} placeholder={kind === 'Evidence' ? 'Describe the evidence (photos taken, readings, sign-off)…' : 'Add a note for the team…'} />
          <div className="mt-2 flex justify-end">
            <Button type="submit" variant="primary" disabled={!text.trim()}>
              Add {kind.toLowerCase()}
            </Button>
          </div>
        </form>
      ) : null}
      {wo.notes.length === 0 ? <p className="text-sm text-text-muted">No notes or evidence recorded.</p> : null}
      <ol className="space-y-3">
        {wo.notes.map((n) => (
          <li key={n.id} className="rounded-xl border border-border p-3.5">
            <div className="flex items-center justify-between gap-2">
              <Badge tone={n.kind === 'Evidence' ? 'brand' : 'neutral'}>{n.kind}</Badge>
              <span className="text-xs text-text-muted">
                {userName(db, n.authorId)} · {timeAgo(n.at)}
              </span>
            </div>
            <p className="mt-2 whitespace-pre-line text-sm text-charcoal-800">{n.text}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

