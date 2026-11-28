'use client';

import { BadgeCheck, CalendarX, HardHat, Pencil, Plus, ShieldAlert, Trash2, UserX, Users } from 'lucide-react';
import { useState } from 'react';
import { HBarList } from '@/components/ui/charts';
import { DataTable, RowAction, type Column } from '@/components/ui/data-table';
import { FormDrawer, enumOpts, opts, type FieldDef } from '@/components/ui/form-builder';
import { MiniList, MiniListItem, PageHeader, StatGrid } from '@/components/ui/layout';
import { Drawer, useFeedback, useRun } from '@/components/ui/overlay';
import { Badge, Button, DatePicker, DetailList, Field, IconButton, Input, KpiCard, Panel, SectionTitle, StatusBadge } from '@/components/ui/primitives';
import { addCertification, deleteTechnician, removeCertification, saveTechnician, type TechnicianInput } from '@/data/actions';
import { formatDate, formatMoney } from '@/data/format';
import { byId, can, isOpenWorkOrder, teamName } from '@/data/selectors';
import type { Certification, Database, Technician } from '@/data/types';
import { useNow } from '@/hooks/use-now';
import { useDb, usePanelParams } from '@/hooks/use-workspace';
import { ActivityFeed, RecordLink, teamOptions } from '../shared';

const DAY = 86_400_000;
const statuses: Technician['status'][] = ['Active', 'On Leave', 'Inactive'];

function certState(cert: Certification, now: Date) {
  const days = (new Date(cert.expiresAt).getTime() - now.getTime()) / DAY;
  if (days < 0) return 'Expired' as const;
  if (days < 30) return 'Expiring' as const;
  return 'Valid' as const;
}

function TechnicianForm({ db, record, onClose }: { db: Database; record?: Technician; onClose: () => void }) {
  const run = useRun();
  const initial: TechnicianInput = record
    ? { employeeNo: record.employeeNo, name: record.name, trade: record.trade, teamId: record.teamId, phone: record.phone, email: record.email, status: record.status, skills: record.skills, hourlyRate: record.hourlyRate, leaveUntil: record.leaveUntil }
    : { employeeNo: `EMP-${1101 + db.technicians.length}`, name: '', trade: '', phone: '', email: '', status: 'Active', skills: [], hourlyRate: 450 };
  const fields = (v: TechnicianInput): FieldDef<TechnicianInput>[] => [
    { name: 'name', label: 'Full name', required: true, wide: true },
    { name: 'employeeNo', label: 'Employee number', required: true },
    { name: 'trade', label: 'Trade', required: true, placeholder: 'e.g. Millwright' },
    { name: 'teamId', label: 'Team', type: 'select', options: teamOptions(db), emptyLabel: 'Unassigned' },
    { name: 'status', label: 'Status', type: 'select', required: true, options: enumOpts(statuses) },
    ...(v.status === 'On Leave' ? [{ name: 'leaveUntil' as const, label: 'On leave until', type: 'date' as const, required: true }] : []),
    { name: 'email', label: 'Email', type: 'email' },
    { name: 'phone', label: 'Phone', type: 'tel' },
    { name: 'hourlyRate', label: 'Cost rate (R/hour)', type: 'number', min: 0, required: true },
    { name: 'skills', label: 'Skills', type: 'tags', wide: true, hint: 'Separate skills with commas.' },
  ];
  return (
    <FormDrawer
      open
      onClose={onClose}
      eyebrow="Technician"
      title={record ? `Edit ${record.name}` : 'Add technician'}
      initial={initial}
      fields={fields}
      submitLabel={record ? 'Save changes' : 'Add technician'}
      onSubmit={(v) => Boolean(run(() => saveTechnician({ ...v, skills: (v.skills ?? []).map((s) => s.trim()).filter(Boolean), leaveUntil: v.status === 'On Leave' ? v.leaveUntil : undefined }, record?.id), record ? 'Technician updated' : (t) => `${t.name} added`))}
    />
  );
}

function TechnicianDrawer({ db, tech, onClose, onEdit }: { db: Database; tech: Technician; onClose: () => void; onEdit: () => void }) {
  const run = useRun();
  const now = useNow();
  const { confirm } = useFeedback();
  const manage = can(db, 'resources.manage');
  const [certName, setCertName] = useState('');
  const [certDate, setCertDate] = useState<string | undefined>();
  const assignments = db.workOrders.filter((w) => w.teamId && w.teamId === tech.teamId && isOpenWorkOrder(w));
  return (
    <Drawer
      open
      onClose={onClose}
      eyebrow={`Technician · ${tech.trade}`}
      title={tech.name}
      subtitle={
        <span className="flex items-center gap-2">
          <StatusBadge status={tech.status} /> <span>{tech.employeeNo}</span>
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
                if (await confirm({ title: `Remove ${tech.name}?`, message: 'Prefer setting the status to Inactive so history is kept. Team leads cannot be removed.', confirmLabel: 'Remove', tone: 'danger' })) {
                  if (run(() => deleteTechnician(tech.id), `${tech.name} removed`) !== undefined) onClose();
                }
              }}
            >
              Remove
            </Button>
            <Button icon={Pencil} onClick={onEdit}>
              Edit
            </Button>
          </>
        ) : null
      }
    >
      <DetailList
        items={[
          ['Team', tech.teamId ? <RecordLink href={`/field-teams?open=${tech.teamId}`}>{teamName(db, tech.teamId)}</RecordLink> : 'Unassigned'],
          ['Cost rate', `${formatMoney(tech.hourlyRate)} / hour`],
          ['Email', tech.email],
          ['Phone', tech.phone],
          ['On leave until', tech.status === 'On Leave' ? formatDate(tech.leaveUntil) : '—'],
          ['Team lead', db.teams.some((t) => t.leadId === tech.id) ? 'Yes' : 'No'],
        ]}
      />
      <SectionTitle>Skills</SectionTitle>
      <div className="flex flex-wrap gap-1.5">
        {tech.skills.length ? tech.skills.map((s) => <Badge key={s}>{s}</Badge>) : <span className="text-sm text-text-muted">No skills recorded.</span>}
      </div>
      <SectionTitle>Certifications</SectionTitle>
      <ul className="divide-y divide-border rounded-xl border border-border">
        {tech.certifications.map((c) => {
          const state = certState(c, now);
          return (
            <li key={c.id} className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-sm">
              <span>
                {c.name}
                <span className="block text-xs text-text-muted">Expires {formatDate(c.expiresAt)}</span>
              </span>
              <span className="flex items-center gap-1">
                <Badge tone={state === 'Expired' ? 'danger' : state === 'Expiring' ? 'warning' : 'success'}>{state}</Badge>
                {manage ? <IconButton icon={Trash2} size="sm" label={`Remove ${c.name}`} onClick={() => run(() => removeCertification(tech.id, c.id), 'Certification removed')} /> : null}
              </span>
            </li>
          );
        })}
        {tech.certifications.length === 0 ? <li className="px-3.5 py-4 text-sm text-text-muted">No certifications recorded.</li> : null}
      </ul>
      {manage ? (
        <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_11rem_auto] sm:items-end">
          <Field label="Certificate" htmlFor="cert-name">
            <Input id="cert-name" value={certName} onChange={(e) => setCertName(e.target.value)} placeholder="e.g. Working at heights" />
          </Field>
          <Field label="Expiry date" htmlFor="cert-date">
            <DatePicker id="cert-date" value={certDate} onChange={setCertDate} />
          </Field>
          <Button
            icon={Plus}
            disabled={!certName.trim() || !certDate}
            onClick={() => {
              if (run(() => addCertification(tech.id, { name: certName.trim(), expiresAt: certDate! }), 'Certification added') !== undefined) {
                setCertName('');
                setCertDate(undefined);
              }
            }}
          >
            Add
          </Button>
        </div>
      ) : null}
      <SectionTitle>Team assignments ({assignments.length})</SectionTitle>
      {assignments.length === 0 ? <p className="text-sm text-text-muted">No open work for this technician’s team.</p> : null}
      <ul className="space-y-1.5 text-sm">
        {assignments.map((w) => (
          <li key={w.id} className="flex items-center justify-between gap-2">
            <RecordLink href={`/work-orders?open=${w.id}`}>{`${w.ref} – ${w.title}`}</RecordLink>
            <StatusBadge status={w.status} />
          </li>
        ))}
      </ul>
      <SectionTitle>Activity</SectionTitle>
      <ActivityFeed db={db} entityId={tech.id} />
    </Drawer>
  );
}

export function TechniciansPage() {
  const db = useDb();
  const now = useNow();
  const panel = usePanelParams();
  const rows = db.technicians;
  const selected = byId(db.technicians, panel.openId ?? undefined);
  const editing = panel.tab === 'edit' && selected;
  const certs = rows.filter((t) => t.status !== 'Inactive').flatMap((t) => t.certifications.map((c) => ({ tech: t, cert: c, state: certState(c, now) })));
  const expiring = certs.filter((c) => c.state !== 'Valid').sort((a, b) => a.cert.expiresAt.localeCompare(b.cert.expiresAt));
  const worstCert = (t: Technician) => {
    const states = t.certifications.map((c) => certState(c, now));
    return states.includes('Expired') ? 'Expired' : states.includes('Expiring') ? 'Expiring' : 'Valid';
  };
  const byTrade = Object.entries(rows.filter((t) => t.status !== 'Inactive').reduce<Record<string, number>>((acc, t) => ({ ...acc, [t.trade]: (acc[t.trade] ?? 0) + 1 }), {}))
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value);

  const columns: Column<Technician>[] = [
    { key: 'emp', header: 'Employee', sortValue: (t) => t.employeeNo, cell: (t) => <span className="text-charcoal-600">{t.employeeNo}</span> },
    { key: 'name', header: 'Name', sortValue: (t) => t.name, cell: (t) => <div><p className="font-medium text-charcoal-900">{t.name}</p><p className="text-xs text-text-muted">{t.trade}</p></div> },
    { key: 'team', header: 'Team', sortValue: (t) => teamName(db, t.teamId), cell: (t) => teamName(db, t.teamId) },
    { key: 'skills', header: 'Skills', csv: (t) => t.skills.join('; '), cell: (t) => <span className="line-clamp-1 max-w-[12rem] text-charcoal-700">{t.skills.join(', ')}</span> },
    { key: 'certs', header: 'Certifications', sortValue: (t) => ['Expired', 'Expiring', 'Valid'].indexOf(worstCert(t)), csv: (t) => worstCert(t), cell: (t) => <Badge tone={worstCert(t) === 'Expired' ? 'danger' : worstCert(t) === 'Expiring' ? 'warning' : 'success'}>{worstCert(t)}</Badge> },
    { key: 'rate', header: 'Rate / hour', sortValue: (t) => t.hourlyRate, cell: (t) => <span className="tabular-nums">{formatMoney(t.hourlyRate)}</span> },
    { key: 'status', header: 'Status', sortValue: (t) => t.status, cell: (t) => <StatusBadge status={t.status} /> },
    { key: 'action', header: 'Action', cell: (t) => <RowAction label="View" onClick={() => panel.open(t.id)} /> },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        section="Resources"
        title="Technicians"
        description="Technician profiles, trades, skills, certifications and availability."
        actions={
          can(db, 'resources.manage') ? (
            <Button variant="primary" icon={Plus} onClick={panel.create}>
              Add technician
            </Button>
          ) : null
        }
      />
      <StatGrid>
        <KpiCard icon={HardHat} label="Active Technicians" value={rows.filter((t) => t.status === 'Active').length} />
        <KpiCard icon={CalendarX} label="On Leave" value={rows.filter((t) => t.status === 'On Leave').length} />
        <KpiCard icon={Users} label="Unassigned" value={rows.filter((t) => t.status !== 'Inactive' && !t.teamId).length} />
        <KpiCard icon={ShieldAlert} label="Certs Expiring (30 days)" value={certs.filter((c) => c.state === 'Expiring').length} tone="warning" />
        <KpiCard icon={BadgeCheck} label="Expired Certifications" value={certs.filter((c) => c.state === 'Expired').length} tone="danger" />
        <KpiCard icon={UserX} label="Inactive" value={rows.filter((t) => t.status === 'Inactive').length} />
      </StatGrid>
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_22.5rem]">
        <Panel title="Technician Directory">
          <DataTable
            rows={rows}
            columns={columns}
            searchText={(t) => `${t.employeeNo} ${t.name} ${t.trade} ${t.skills.join(' ')} ${teamName(db, t.teamId)}`}
            searchPlaceholder="Search by name, trade, skill or team…"
            filters={[{ id: 'team', label: 'All teams', options: opts(db.teams, (t) => t.name), predicate: (t, v) => t.teamId === v }]}
            tabs={[{ id: 'all', label: 'All', filter: () => true }, ...statuses.map((s) => ({ id: s, label: s, filter: (t: Technician) => t.status === s }))]}
            onRowClick={(t) => panel.open(t.id)}
            exportName="technicians"
            emptyTitle="No technicians yet"
          />
        </Panel>
        <div className="space-y-5">
          <Panel title="Certification Watch">
            {expiring.length === 0 ? <p className="text-sm text-text-muted">All certifications are valid for at least 30 days.</p> : null}
            <MiniList>
              {expiring.slice(0, 6).map(({ tech, cert, state }) => (
                <MiniListItem key={cert.id} icon={ShieldAlert} title={tech.name} subtitle={cert.name} meta={<Badge tone={state === 'Expired' ? 'danger' : 'warning'}>{formatDate(cert.expiresAt)}</Badge>} onClick={() => panel.open(tech.id)} />
              ))}
            </MiniList>
          </Panel>
          <Panel title="Headcount by Trade">
            <HBarList items={byTrade} />
          </Panel>
        </div>
      </div>
      {panel.isNew ? <TechnicianForm db={db} onClose={panel.close} /> : null}
      {editing ? <TechnicianForm key={selected.id} db={db} record={selected} onClose={() => panel.setTab()} /> : null}
      {selected && !editing ? <TechnicianDrawer key={selected.id} db={db} tech={selected} onClose={panel.close} onEdit={() => panel.setTab('edit')} /> : null}
    </div>
  );
}
