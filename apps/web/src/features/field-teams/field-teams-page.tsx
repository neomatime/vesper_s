'use client';

import { CircleSlash, HardHat, MapPin, Pencil, Plus, Radio, Trash2, TriangleAlert, Truck, Users, Wrench } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { DataTable, RowAction, type Column } from '@/components/ui/data-table';
import { FormDrawer, enumOpts, opts, type FieldDef } from '@/components/ui/form-builder';
import { PageHeader, StatGrid } from '@/components/ui/layout';
import { Drawer, useFeedback, useRun } from '@/components/ui/overlay';
import { Button, DetailList, Field, KpiCard, Panel, ProgressBar, SectionTitle, Select, StatusBadge, cx } from '@/components/ui/primitives';
import { deleteTeam, reportTeamLocation, saveTeam, type TeamInput } from '@/data/actions';
import { timeAgo } from '@/data/format';
import { byId, can, isOpenWorkOrder, siteName, workOrderSla } from '@/data/selectors';
import type { Database, Team } from '@/data/types';
import { useNow } from '@/hooks/use-now';
import { useDb, usePanelParams } from '@/hooks/use-workspace';
import { TeamSchedule } from '../schedule';
import { ActivityFeed, RecordLink, SimulatedNotice } from '../shared';

const teamStatuses: Team['status'][] = ['On Site', 'In Transit', 'Available', 'Off Duty'];

function TeamForm({ db, record, onClose }: { db: Database; record?: Team; onClose: () => void }) {
  const run = useRun();
  const initial: TeamInput = record
    ? { name: record.name, leadId: record.leadId, specialty: record.specialty, vehicle: record.vehicle, status: record.status }
    : { name: `Team ${String.fromCharCode(65 + db.teams.length)}`, specialty: '', vehicle: '', status: 'Available' };
  const fields: FieldDef<TeamInput>[] = [
    { name: 'name', label: 'Team name', required: true },
    { name: 'status', label: 'Status', type: 'select', required: true, options: enumOpts(teamStatuses) },
    { name: 'specialty', label: 'Specialty', required: true, wide: true, placeholder: 'e.g. Conveyors & belting' },
    { name: 'leadId', label: 'Team lead', type: 'select', options: opts(db.technicians.filter((t) => t.status !== 'Inactive'), (t) => `${t.name} — ${t.trade}`), emptyLabel: 'No lead assigned' },
    { name: 'vehicle', label: 'Vehicle', placeholder: 'e.g. LDV-07 (Hilux)' },
  ];
  return (
    <FormDrawer
      open
      onClose={onClose}
      eyebrow="Field team"
      title={record ? `Edit ${record.name}` : 'Add team'}
      initial={initial}
      fields={fields}
      submitLabel={record ? 'Save changes' : 'Add team'}
      onSubmit={(v) => Boolean(run(() => saveTeam(v, record?.id), record ? 'Team updated' : (t) => `${t.name} added`))}
    />
  );
}

function TeamDrawer({ db, team, onClose, onEdit }: { db: Database; team: Team; onClose: () => void; onEdit: () => void }) {
  const run = useRun();
  const router = useRouter();
  const { confirm } = useFeedback();
  const members = db.technicians.filter((t) => t.teamId === team.id);
  const assignments = db.workOrders.filter((w) => w.teamId === team.id && isOpenWorkOrder(w));
  const [status, setStatus] = useState<Team['status']>(team.status);
  const [siteId, setSiteId] = useState(team.lastKnownSiteId ?? '');
  const manage = can(db, 'resources.manage');
  return (
    <Drawer
      open
      onClose={onClose}
      eyebrow={`Field team · ${team.specialty}`}
      title={team.name}
      subtitle={<StatusBadge status={team.status} />}
      footer={
        manage ? (
          <>
            <Button
              variant="danger"
              icon={Trash2}
              className="mr-auto"
              onClick={async () => {
                if (await confirm({ title: `Delete ${team.name}?`, message: 'Members will be left unassigned. Teams with open work orders cannot be deleted.', confirmLabel: 'Delete team', tone: 'danger' })) {
                  if (run(() => deleteTeam(team.id), `${team.name} deleted`) !== undefined) onClose();
                }
              }}
            >
              Delete
            </Button>
            <Button icon={Pencil} onClick={onEdit}>
              Edit team
            </Button>
          </>
        ) : null
      }
    >
      <DetailList
        items={[
          ['Team lead', team.leadId ? <RecordLink href={`/technicians?open=${team.leadId}`}>{byId(db.technicians, team.leadId)?.name ?? '—'}</RecordLink> : 'Not assigned'],
          ['Vehicle', team.vehicle],
          ['Last reported location', team.lastKnownSiteId ? siteName(db, team.lastKnownSiteId) : 'Not reported'],
          ['Reported', team.lastReportedAt ? timeAgo(team.lastReportedAt) : '—'],
        ]}
      />
      {can(db, 'dispatch.manage') ? (
        <>
          <SectionTitle>Report status</SectionTitle>
          <div className="grid gap-3 rounded-xl border border-border p-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
            <Field label="Status" htmlFor="team-status">
              <Select id="team-status" value={status} onChange={(e) => setStatus(e.target.value as Team['status'])}>
                {teamStatuses.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Location" htmlFor="team-site">
              <Select id="team-site" value={siteId} onChange={(e) => setSiteId(e.target.value)}>
                <option value="">Not on a site</option>
                {db.sites.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </Select>
            </Field>
            <Button variant="primary" icon={Radio} onClick={() => run(() => reportTeamLocation(team.id, status, siteId || undefined), 'Status recorded')}>
              Record
            </Button>
          </div>
          <SimulatedNotice>Positions are entered manually by a dispatcher. Live GPS tracking is not connected.</SimulatedNotice>
        </>
      ) : null}
      <SectionTitle>Members ({members.length})</SectionTitle>
      {members.length === 0 ? <p className="text-sm text-text-muted">No technicians assigned. Assign them from Technicians.</p> : null}
      <ul className="divide-y divide-border">
        {members.map((t) => (
          <li key={t.id} className="flex items-center justify-between py-2.5 text-sm">
            <RecordLink href={`/technicians?open=${t.id}`}>{t.name}</RecordLink>
            <span className="text-charcoal-600">{t.trade}</span>
            <StatusBadge status={t.status} />
          </li>
        ))}
      </ul>
      <SectionTitle>Open assignments ({assignments.length})</SectionTitle>
      {assignments.length === 0 ? <p className="text-sm text-text-muted">No open work assigned.</p> : null}
      <ul className="space-y-2">
        {assignments.map((w) => (
          <li key={w.id}>
            <button type="button" onClick={() => router.push(`/work-orders?open=${w.id}`)} className="flex w-full items-center justify-between gap-3 rounded-lg border border-border px-3 py-2.5 text-left text-sm hover:bg-mineral-50">
              <span className="min-w-0 truncate">
                <span className="font-medium">{w.ref}</span> – {w.title}
              </span>
              <StatusBadge status={w.status} />
            </button>
          </li>
        ))}
      </ul>
      <SectionTitle>Activity</SectionTitle>
      <ActivityFeed db={db} entityId={team.id} />
    </Drawer>
  );
}

export function FieldTeamsPage() {
  const db = useDb();
  const now = useNow();
  const panel = usePanelParams();
  const router = useRouter();
  const teams = db.teams;
  const selected = byId(db.teams, panel.openId ?? undefined);
  const editing = panel.tab === 'edit' && selected;
  const activeTechs = db.technicians.filter((t) => t.status !== 'Inactive');
  const openWos = useMemo(() => db.workOrders.filter(isOpenWorkOrder), [db]);
  const currentAssignment = (team: Team) =>
    openWos.filter((w) => w.teamId === team.id).sort((a, b) => (a.status === 'In Progress' ? -1 : b.status === 'In Progress' ? 1 : (a.scheduledStart ?? '').localeCompare(b.scheduledStart ?? '')))[0];

  const finishedByTeam = (teamId?: string) => db.workOrders.filter((w) => w.completedAt && (!teamId || w.teamId === teamId));
  const allFinished = finishedByTeam();
  const assignedTotal = db.workOrders.filter((w) => w.teamId && w.status !== 'Cancelled');
  const completion = assignedTotal.length ? (allFinished.filter((w) => w.teamId).length / assignedTotal.length) * 100 : 0;
  const slaAdherence = allFinished.length ? (allFinished.filter((w) => workOrderSla(w, now) === 'Met').length / allFinished.length) * 100 : 0;
  const onSchedule = allFinished.filter((w) => w.scheduledEnd);
  const onTime = onSchedule.length ? (onSchedule.filter((w) => new Date(w.completedAt!) <= new Date(w.scheduledEnd!)).length / onSchedule.length) * 100 : 0;

  const alerts = [
    ...teams.flatMap((t) => {
      const delayed = openWos.filter((w) => w.teamId === t.id && workOrderSla(w, now) !== 'On track');
      return delayed.map((w) => ({ id: `d-${w.id}`, text: `${t.name} – ${w.ref} ${workOrderSla(w, now) === 'Breached' ? 'past SLA' : 'at SLA risk'}`, sub: siteName(db, w.siteId), href: `/work-orders?open=${w.id}`, tone: 'danger' }));
    }),
    ...db.technicians
      .filter((t) => t.status === 'On Leave' && t.teamId)
      .map((t) => ({ id: `l-${t.id}`, text: `${byId(db.teams, t.teamId)?.name} – ${t.name} on leave`, sub: t.trade, href: `/technicians?open=${t.id}`, tone: 'warning' })),
  ];

  const columns: Column<Team>[] = [
    { key: 'name', header: 'Team', sortValue: (t) => t.name, cell: (t) => <span className="inline-flex items-center gap-2 font-medium text-charcoal-900"><Users aria-hidden size={15} className="text-charcoal-600" />{t.name}</span> },
    { key: 'site', header: 'Last Reported Site', sortValue: (t) => siteName(db, t.lastKnownSiteId), cell: (t) => (t.lastKnownSiteId ? <div><p className="font-medium">{siteName(db, t.lastKnownSiteId)}</p><p className="text-xs text-text-muted">{t.specialty}</p></div> : <span className="text-charcoal-500">{t.specialty}</span>) },
    { key: 'lead', header: 'Team Lead', sortValue: (t) => byId(db.technicians, t.leadId)?.name ?? '', cell: (t) => byId(db.technicians, t.leadId)?.name ?? '—' },
    { key: 'techs', header: 'Technicians', sortValue: (t) => db.technicians.filter((x) => x.teamId === t.id).length, cell: (t) => db.technicians.filter((x) => x.teamId === t.id).length },
    {
      key: 'assignment',
      header: 'Current Assignment',
      sortValue: (t) => currentAssignment(t)?.ref ?? '',
      cell: (t) => {
        const w = currentAssignment(t);
        return w ? <RecordLink href={`/work-orders?open=${w.id}`}>{`${w.ref} – ${w.title}`}</RecordLink> : <span className="text-charcoal-500">Standby</span>;
      },
    },
    { key: 'status', header: 'Status', sortValue: (t) => t.status, cell: (t) => <StatusBadge status={t.status} /> },
    { key: 'action', header: 'Action', cell: (t) => <RowAction label="View" onClick={() => panel.open(t.id)} /> },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        section="Operations"
        title="Field Teams"
        description="Manage field teams, assignments, availability and performance across all sites."
        actions={
          can(db, 'resources.manage') ? (
            <Button variant="primary" icon={Plus} onClick={panel.create}>
              Add Team
            </Button>
          ) : null
        }
      />
      <StatGrid>
        <KpiCard icon={Users} label="Field Teams" value={teams.length} />
        <KpiCard icon={HardHat} label="Technicians" value={activeTechs.length} />
        <KpiCard icon={MapPin} label="On Site" value={teams.filter((t) => t.status === 'On Site').length} hint="Teams" />
        <KpiCard icon={Truck} label="In Transit" value={teams.filter((t) => t.status === 'In Transit').length} hint="Teams" />
        <KpiCard icon={Wrench} label="On Assignment" value={openWos.filter((w) => w.teamId).length} hint="Open work orders" />
        <KpiCard icon={CircleSlash} label="Unavailable" value={db.technicians.filter((t) => t.status === 'On Leave').length + teams.filter((t) => t.status === 'Off Duty').length} tone="danger" hint="On leave or off duty" />
      </StatGrid>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_22.5rem]">
        <div className="min-w-0 space-y-5">
          <Panel title={`Teams (${teams.length})`}>
            <DataTable
              rows={teams}
              columns={columns}
              searchText={(t) => `${t.name} ${t.specialty} ${byId(db.technicians, t.leadId)?.name ?? ''} ${siteName(db, t.lastKnownSiteId)}`}
              searchPlaceholder="Search teams by name, site or lead…"
              filters={[{ id: 'status', label: 'All statuses', options: enumOpts(teamStatuses), predicate: (t, v) => t.status === v }]}
              onRowClick={(t) => panel.open(t.id)}
              exportName="field-teams"
              emptyTitle="No teams yet"
              emptyMessage="Add a team, then assign technicians to it."
            />
          </Panel>
          <Panel title="Team Schedule">
            <TeamSchedule db={db} now={now} onOpen={(w) => router.push(`/work-orders?open=${w.id}`)} />
          </Panel>
        </div>
        <div className="space-y-5">
          <Panel title="Team Locations">
            <div className="relative h-52 overflow-hidden rounded-xl bg-[radial-gradient(circle_at_40%_45%,#c8ad84,transparent_60%),linear-gradient(140deg,#e7d9bf,#b99b72)]">
              <svg aria-hidden viewBox="0 0 100 60" preserveAspectRatio="none" className="absolute inset-0 h-full w-full opacity-30">
                {[6, 12, 18, 24, 30].map((r) => (
                  <ellipse key={r} cx="45" cy="30" rx={r * 1.5} ry={r} fill="none" stroke="#6b4f2c" strokeWidth="0.3" />
                ))}
              </svg>
              {teams
                .filter((t) => t.lastKnownSiteId)
                .map((t, i) => {
                  const site = byId(db.sites, t.lastKnownSiteId)!;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => panel.open(t.id)}
                      className="absolute flex -translate-x-1/2 -translate-y-1/2 items-center gap-1"
                      style={{ left: `${Math.min(85, Math.max(12, site.mapX + i * 2))}%`, top: `${Math.min(85, Math.max(15, site.mapY + i * 3))}%` }}
                      title={`${t.name} last reported at ${site.name}`}
                    >
                      <span className={cx('h-3.5 w-3.5 rounded-full border-2 border-white shadow', t.status === 'In Transit' ? 'bg-amber-500' : 'bg-brand-700')} />
                      <span className="whitespace-nowrap rounded-md bg-black/70 px-1.5 py-0.5 text-[0.65rem] text-white">{t.name}</span>
                    </button>
                  );
                })}
            </div>
            <SimulatedNotice>Last manually reported site per team on a schematic layout. Not live GPS — tracking is not connected.</SimulatedNotice>
          </Panel>
          <Panel title={<>Team Performance <span className="text-sm text-text-muted">(all recorded work)</span></>}>
            {[
              ['Work Order Completion', completion],
              ['SLA Adherence', slaAdherence],
              ['Completed Within Planned Window', onTime],
            ].map(([label, value]) => (
              <div key={label as string} className="mb-4 last:mb-0">
                <div className="mb-1.5 flex justify-between text-sm">
                  <span className="text-charcoal-700">{label}</span>
                  <span className="text-charcoal-900">{Math.round(value as number)}%</span>
                </div>
                <ProgressBar value={value as number} />
              </div>
            ))}
          </Panel>
          <Panel title="Team Alerts" actions={<span className="text-xs text-text-muted">{alerts.length}</span>}>
            {alerts.length === 0 ? <p className="text-sm text-text-muted">No team alerts.</p> : null}
            <ul className="space-y-3">
              {alerts.slice(0, 5).map((a) => (
                <li key={a.id}>
                  <button type="button" onClick={() => router.push(a.href)} className="flex w-full items-start gap-3 rounded-lg text-left hover:bg-mineral-50">
                    <span className={a.tone === 'danger' ? 'rounded-lg bg-red-50 p-1.5 text-red-600' : 'rounded-lg bg-amber-50 p-1.5 text-amber-600'}>
                      <TriangleAlert aria-hidden size={16} />
                    </span>
                    <span>
                      <span className="block text-sm text-charcoal-900">{a.text}</span>
                      <span className="block text-xs text-text-muted">{a.sub}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>

      {panel.isNew ? <TeamForm db={db} onClose={panel.close} /> : null}
      {editing ? <TeamForm key={selected.id} db={db} record={selected} onClose={() => panel.setTab()} /> : null}
      {selected && !editing ? <TeamDrawer key={selected.id} db={db} team={selected} onClose={panel.close} onEdit={() => panel.setTab('edit')} /> : null}
    </div>
  );
}
