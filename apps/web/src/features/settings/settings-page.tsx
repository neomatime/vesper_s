'use client';

import {
  Bell,
  Building2,
  ChartColumn,
  Clock,
  CreditCard,
  FileText,
  Globe,
  History,
  KeyRound,
  Layers,
  Lock,
  Pencil,
  Plug,
  Plus,
  Settings,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
  Workflow,
  Wrench,
  CalendarDays,
  Languages,
  MapPin,
} from 'lucide-react';
import Link from 'next/link';
import { useState, type ReactNode } from 'react';
import { FormDrawer, enumOpts, opts, type FieldDef } from '@/components/ui/form-builder';
import { PageHeader } from '@/components/ui/layout';
import { InlineNotice, useFeedback, useRun } from '@/components/ui/overlay';
import { Badge, Button, Card, Checkbox, DetailList, Field, IconButton, Input, Panel, Select, StatusBadge, Toggle, cx } from '@/components/ui/primitives';
import {
  deleteRole,
  deleteSlaRule,
  removeUser,
  saveRole,
  saveSlaRule,
  saveUser,
  setNotificationPref,
  setUserStatus,
  setWorkflowRule,
  updateOrganisation,
  updateSecurity,
  type RoleInput,
  type SlaRuleInput,
  type UserInput,
} from '@/data/actions';
import { formatDate, timeAgo } from '@/data/format';
import { byId, can, currentRole, customerName, trialDaysLeft } from '@/data/selectors';
import { priorities, type Database, type OrganisationSettings, type PermissionKey, type Role, type SlaRule, type User } from '@/data/types';
import { useNow } from '@/hooks/use-now';
import { useDb, usePanelParams } from '@/hooks/use-workspace';
import { ActivityTable } from '../account/activity-history-page';
import { permissionLabels } from '../account/my-profile-page';

type SectionId = 'general' | 'organisation' | 'users' | 'roles' | 'sla' | 'workflows' | 'notifications' | 'integrations' | 'security' | 'audit' | 'billing';

const sections: Array<{ id: SectionId; label: string; icon: typeof Settings; description: string }> = [
  { id: 'general', label: 'General', icon: Settings, description: 'Configure your organisation details, brand, regional settings and system preferences.' },
  { id: 'organisation', label: 'Organisation & Sites', icon: ChartColumn, description: 'Company, tax and invoicing details, and the customer sites you service.' },
  { id: 'users', label: 'Users & Access', icon: Users, description: 'Invite people, assign roles and control which sites they can see.' },
  { id: 'roles', label: 'Roles & Permissions', icon: ShieldCheck, description: 'What each role is allowed to do.' },
  { id: 'sla', label: 'SLA & Service Rules', icon: Layers, description: 'Response and resolution targets by priority.' },
  { id: 'workflows', label: 'Workflows', icon: Workflow, description: 'Business rules applied to requests, work orders and invoicing.' },
  { id: 'notifications', label: 'Notifications', icon: Bell, description: 'Which events raise alerts, in the app and by email.' },
  { id: 'integrations', label: 'Integrations', icon: Plug, description: 'Connections to other systems.' },
  { id: 'security', label: 'Security', icon: Lock, description: 'Sign-in and session policies for your organisation.' },
  { id: 'audit', label: 'Audit & Activity Log', icon: History, description: 'Read-only record of every change in the workspace.' },
  { id: 'billing', label: 'Billing & Subscription', icon: CreditCard, description: 'Your VESPER S plan, trial and usage.' },
];

const sensitive = new Set<SectionId>(['general', 'organisation', 'users', 'roles', 'sla', 'workflows', 'integrations', 'security', 'billing']);
const allPermissions = Object.keys(permissionLabels) as PermissionKey[];

function Row({ icon: Icon, label, children }: { icon: typeof Settings; label: string; children: ReactNode }) {
  return (
    <div className="grid items-center gap-2 border-b border-border/60 py-2.5 last:border-0 sm:grid-cols-[1fr_minmax(0,16rem)]">
      <span className="flex items-center gap-3 text-sm text-charcoal-800">
        <Icon aria-hidden size={18} strokeWidth={1.6} className="text-charcoal-600" />
        {label}
      </span>
      {children}
    </div>
  );
}

/* ==================================================================== general */

function GeneralSection({ db, editable }: { db: Database; editable: boolean }) {
  const run = useRun();
  const [editing, setEditing] = useState(false);
  const [accent, setAccent] = useState(db.organisation.accent);
  const o = db.organisation;
  const set = (patch: Partial<OrganisationSettings>) => run(() => updateOrganisation(patch), 'Setting saved');
  const selectRow = (icon: typeof Settings, label: string, key: keyof OrganisationSettings, options: string[]) => (
    <Row icon={icon} label={label}>
      <Select aria-label={label} disabled={!editable} value={String(o[key])} onChange={(e) => set({ [key]: key === 'defaultSlaHours' ? Number(e.target.value) : e.target.value } as Partial<OrganisationSettings>)}>
        {options.map((v) => (
          <option key={v} value={v}>
            {key === 'defaultSlaHours' ? `${v} hours` : v}
          </option>
        ))}
      </Select>
    </Row>
  );
  const orgFields: FieldDef<Pick<OrganisationSettings, 'name' | 'tradingName' | 'registrationNumber' | 'vatNumber' | 'industry' | 'headOffice' | 'email' | 'phone'>>[] = [
    { name: 'name', label: 'Registered name', required: true, wide: true },
    { name: 'tradingName', label: 'Trading name', required: true },
    { name: 'industry', label: 'Industry', required: true },
    { name: 'registrationNumber', label: 'Registration number', required: true },
    { name: 'vatNumber', label: 'VAT number' },
    { name: 'headOffice', label: 'Head office', required: true, wide: true },
    { name: 'email', label: 'Contact email', type: 'email', required: true },
    { name: 'phone', label: 'Contact phone', type: 'tel' },
  ];
  return (
    <div className="grid grid-cols-1 gap-5 2xl:grid-cols-2">
      <Panel title="Organisation Details" description="Core information about your organisation." actions={editable ? <Button size="sm" icon={Pencil} onClick={() => setEditing(true)}>Edit</Button> : null}>
        <DetailList
          items={[
            ['Organisation name', o.name],
            ['Registration number', o.registrationNumber],
            ['VAT number', o.vatNumber],
            ['Industry', o.industry],
            ['Head office', o.headOffice],
            ['Contact email', o.email],
            ['Contact phone', o.phone],
          ]}
        />
      </Panel>
      <Panel title="Branding" description="Your organisation’s visual identity in VESPER S.">
        <div className="flex flex-wrap items-start gap-5">
          <div className="flex h-24 w-40 items-center justify-center rounded-xl text-center text-sm font-medium tracking-[0.2em] text-white" style={{ background: accent }}>
            {o.tradingName.split(' ')[0]?.toUpperCase()}
          </div>
          <div className="min-w-[12rem] flex-1 space-y-3">
            <p className="text-xs text-text-muted">Logo upload needs file storage, which is not connected yet.</p>
            <Field label="Brand colour (accent)" htmlFor="brand-accent">
              <div className="flex items-center gap-2">
                <input aria-label="Pick colour" type="color" disabled={!editable} value={accent} onChange={(e) => setAccent(e.target.value)} className="h-9.5 w-11 cursor-pointer rounded-lg border border-border bg-surface p-1" />
                <Input id="brand-accent" disabled={!editable} value={accent} onChange={(e) => setAccent(e.target.value)} className="max-w-[9rem]" />
              </div>
            </Field>
            {editable ? (
              <div className="flex gap-2">
                <Button size="sm" disabled={accent === o.accent} onClick={() => setAccent(o.accent)}>
                  Discard
                </Button>
                <Button size="sm" variant="primary" disabled={accent === o.accent || !/^#[0-9a-f]{6}$/i.test(accent)} onClick={() => set({ accent })}>
                  Save colour
                </Button>
              </div>
            ) : null}
          </div>
        </div>
      </Panel>
      <Panel title="System Preferences" description="Key system behaviour and defaults.">
        {selectRow(Globe, 'Default time zone', 'timezone', ['Africa/Johannesburg', 'Africa/Windhoek', 'Africa/Gaborone', 'Africa/Harare'])}
        {selectRow(CalendarDays, 'Date format', 'dateFormat', ['DD MMM YYYY', 'YYYY-MM-DD', 'DD/MM/YYYY'])}
        {selectRow(Clock, 'Time format', 'timeFormat', ['24-hour', '12-hour'])}
        {selectRow(Languages, 'Language', 'language', ['English (South Africa)', 'English (United Kingdom)'])}
      </Panel>
      <Panel title="Operational Defaults" description="Default values for new requests and work orders.">
        {selectRow(Wrench, 'Default work order priority', 'defaultPriority', priorities)}
        {selectRow(CalendarDays, 'Default SLA target (no rule)', 'defaultSlaHours', ['24', '48', '72', '120'])}
        <h3 className="mb-1 mt-5 text-sm font-medium text-charcoal-900">Regional & Compliance</h3>
        {selectRow(MapPin, 'Country / region', 'country', ['South Africa', 'Namibia', 'Botswana', 'Zimbabwe'])}
        {selectRow(ShieldCheck, 'Compliance framework', 'complianceFramework', ['Mine Health and Safety Act (MHSA)', 'ISO 45001', 'Other'])}
      </Panel>
      <Panel title="Quick Overview" description="A snapshot of your organisation’s configuration." className="2xl:col-span-2">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {[
            { icon: Users, label: 'Users', value: db.users.length },
            { icon: ShieldCheck, label: 'Roles', value: db.roles.length },
            { icon: Building2, label: 'Sites', value: db.sites.filter((s) => s.active).length },
            { icon: Layers, label: 'SLA rules', value: db.slaRules.filter((r) => r.active).length },
            { icon: Plug, label: 'Integrations', value: 0 },
          ].map((s) => (
            <div key={s.label} className="rounded-xl border border-border p-4 text-center">
              <span className="mx-auto inline-flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
                <s.icon aria-hidden size={20} />
              </span>
              <p className="mt-2 text-xl font-light">{s.value}</p>
              <p className="text-xs text-text-muted">{s.label}</p>
            </div>
          ))}
        </div>
      </Panel>
      {editing ? (
        <FormDrawer
          open
          onClose={() => setEditing(false)}
          eyebrow="Settings"
          title="Organisation details"
          initial={{ name: o.name, tradingName: o.tradingName, registrationNumber: o.registrationNumber, vatNumber: o.vatNumber, industry: o.industry, headOffice: o.headOffice, email: o.email, phone: o.phone }}
          fields={orgFields}
          submitLabel="Save details"
          onSubmit={(v) => run(() => updateOrganisation(v), 'Organisation details saved') !== undefined}
        />
      ) : null}
    </div>
  );
}

/* ==================================================================== organisation & sites */

function OrganisationSection({ db, editable }: { db: Database; editable: boolean }) {
  const run = useRun();
  const o = db.organisation;
  const [vat, setVat] = useState(String(o.vatRate));
  const [terms, setTerms] = useState(String(o.paymentTermsDays));
  const [prefix, setPrefix] = useState(o.invoicePrefix);
  return (
    <div className="space-y-5">
      <Panel title="Tax & Invoicing" description="Applied to new quotations and invoices. Existing documents keep their own VAT rate.">
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="VAT rate (%)" htmlFor="org-vat">
            <Input id="org-vat" type="number" min={0} max={30} step={0.5} disabled={!editable} value={vat} onChange={(e) => setVat(e.target.value)} />
          </Field>
          <Field label="Default payment terms (days)" htmlFor="org-terms">
            <Input id="org-terms" type="number" min={0} max={120} disabled={!editable} value={terms} onChange={(e) => setTerms(e.target.value)} />
          </Field>
          <Field label="Invoice number prefix" htmlFor="org-prefix" hint="Changing it affects new invoice numbers only.">
            <Input id="org-prefix" disabled value={prefix} onChange={(e) => setPrefix(e.target.value)} />
          </Field>
        </div>
        {editable ? (
          <div className="mt-4 flex justify-end">
            <Button variant="primary" onClick={() => run(() => updateOrganisation({ vatRate: Number(vat), paymentTermsDays: Number(terms) }), 'Tax and invoicing saved')}>
              Save
            </Button>
          </div>
        ) : null}
      </Panel>
      <Panel title={`Customer Sites (${db.sites.length})`} description="Sites belong to customers. Add or edit them from the customer record.">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[36rem] text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs text-charcoal-600">
                <th className="py-2.5 font-normal">Site</th>
                <th className="py-2.5 font-normal">Customer</th>
                <th className="py-2.5 font-normal">Type</th>
                <th className="py-2.5 font-normal">Region</th>
                <th className="py-2.5 font-normal">Status</th>
              </tr>
            </thead>
            <tbody>
              {db.sites.map((s) => (
                <tr key={s.id} className="border-b border-border/70">
                  <td className="py-2.5 font-medium">
                    {s.name} <span className="text-xs font-normal text-text-muted">{s.code}</span>
                  </td>
                  <td className="py-2.5">
                    <Link href={`/customers?open=${s.customerId}`} className="text-brand-800 hover:underline">
                      {customerName(db, s.customerId)}
                    </Link>
                  </td>
                  <td className="py-2.5">{s.kind}</td>
                  <td className="py-2.5">{s.region}</td>
                  <td className="py-2.5">
                    <StatusBadge status={s.active ? 'Active' : 'Inactive'} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}

/* ==================================================================== users */

function UsersSection({ db, editable }: { db: Database; editable: boolean }) {
  const run = useRun();
  const { confirm } = useFeedback();
  const [form, setForm] = useState<{ record?: User } | null>(null);
  const actorIsOwner = currentRole(db)?.id === 'role_owner';
  const fields = (record?: User): FieldDef<UserInput>[] => [
    { name: 'name', label: 'Full name', required: true, wide: true },
    { name: 'email', label: 'Work email', type: 'email', required: true },
    { name: 'phone', label: 'Phone', type: 'tel' },
    { name: 'jobTitle', label: 'Job title', required: true },
    {
      name: 'roleId',
      label: 'Role',
      type: 'select',
      required: true,
      options: db.roles.filter((r) => r.id !== 'role_owner' || actorIsOwner).map((r) => ({ value: r.id, label: r.name })),
      disabled: record?.id === db.currentUserId,
      hint: record?.id === db.currentUserId ? 'You cannot change your own role.' : undefined,
    },
    { name: 'siteIds', label: 'Site access', type: 'multiselect', wide: true, options: opts(db.sites, (s) => s.name), hint: 'Leave empty for access to all sites.' },
  ];
  return (
    <Panel title={`Users (${db.users.length})`} description="Invitations are recorded here; email delivery and sign-in are not connected in this demo." actions={editable ? <Button size="sm" variant="primary" icon={UserPlus} onClick={() => setForm({})}>Invite user</Button> : null}>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[44rem] text-sm">
          <thead>
            <tr className="border-b border-border text-left text-xs text-charcoal-600">
              <th className="py-2.5 font-normal">User</th>
              <th className="py-2.5 font-normal">Role</th>
              <th className="py-2.5 font-normal">Sites</th>
              <th className="py-2.5 font-normal">Last active</th>
              <th className="py-2.5 font-normal">Status</th>
              <th className="py-2.5" />
            </tr>
          </thead>
          <tbody>
            {db.users.map((u) => {
              const self = u.id === db.currentUserId;
              const ownerProtected = u.roleId === 'role_owner' && !actorIsOwner;
              return (
                <tr key={u.id} className="border-b border-border/70">
                  <td className="py-2.5">
                    <p className="font-medium">
                      {u.name} {self ? <Badge tone="brand">You</Badge> : null}
                    </p>
                    <p className="text-xs text-text-muted">{u.email}</p>
                  </td>
                  <td className="py-2.5">{byId(db.roles, u.roleId)?.name}</td>
                  <td className="py-2.5 text-charcoal-700">{u.siteIds.length ? `${u.siteIds.length} site(s)` : 'All sites'}</td>
                  <td className="py-2.5 text-charcoal-700">{u.lastActiveAt ? timeAgo(u.lastActiveAt) : '—'}</td>
                  <td className="py-2.5">
                    <StatusBadge status={u.status} />
                  </td>
                  <td className="py-2.5 text-right">
                    {editable && !ownerProtected ? (
                      <span className="inline-flex gap-1">
                        <IconButton icon={Pencil} size="sm" label={`Edit ${u.name}`} onClick={() => setForm({ record: u })} />
                        {!self && u.status === 'Active' ? (
                          <Button
                            size="xs"
                            variant="danger"
                            onClick={async () => {
                              if (await confirm({ title: `Suspend ${u.name}?`, message: 'They will lose access until reactivated.', confirmLabel: 'Suspend', tone: 'danger' })) run(() => setUserStatus(u.id, 'Suspended'), `${u.name} suspended`);
                            }}
                          >
                            Suspend
                          </Button>
                        ) : null}
                        {!self && u.status === 'Suspended' ? <Button size="xs" onClick={() => run(() => setUserStatus(u.id, 'Active'), `${u.name} reactivated`)}>Reactivate</Button> : null}
                        {u.status === 'Invited' ? (
                          <Button
                            size="xs"
                            variant="danger"
                            onClick={async () => {
                              if (await confirm({ title: 'Revoke invitation?', message: `${u.email} will be removed from the invite list.`, confirmLabel: 'Revoke', tone: 'danger' })) run(() => removeUser(u.id), 'Invitation revoked');
                            }}
                          >
                            Revoke
                          </Button>
                        ) : null}
                      </span>
                    ) : null}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {form ? (
        <FormDrawer
          key={form.record?.id ?? 'new'}
          open
          onClose={() => setForm(null)}
          eyebrow="Users & Access"
          title={form.record ? `Edit ${form.record.name}` : 'Invite user'}
          initial={form.record ? { name: form.record.name, email: form.record.email, phone: form.record.phone, jobTitle: form.record.jobTitle, roleId: form.record.roleId, siteIds: form.record.siteIds } : { name: '', email: '', phone: '', jobTitle: '', roleId: 'role_dispatch', siteIds: [] }}
          fields={fields(form.record)}
          submitLabel={form.record ? 'Save changes' : 'Record invitation'}
          onSubmit={(v) => run(() => saveUser({ ...v, siteIds: v.siteIds ?? [] }, form.record?.id), form.record ? 'User updated' : 'Invitation recorded (no email sent)') !== undefined}
        />
      ) : null}
    </Panel>
  );
}

/* ==================================================================== roles */

function RolesSection({ db, editable }: { db: Database; editable: boolean }) {
  const run = useRun();
  const { confirm } = useFeedback();
  const [form, setForm] = useState<{ record?: Role } | null>(null);
  const [perms, setPerms] = useState<PermissionKey[]>([]);
  const myRoleId = currentRole(db)?.id;
  const open = (record?: Role) => {
    setPerms(record?.permissions ?? []);
    setForm({ record });
  };
  return (
    <Panel title="Roles & Permissions" description="System roles are fixed. Create custom roles for other combinations." actions={editable ? <Button size="sm" variant="primary" icon={Plus} onClick={() => open()}>New role</Button> : null}>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[52rem] text-sm">
          <thead>
            <tr className="border-b border-border text-left text-xs text-charcoal-600">
              <th className="sticky left-0 bg-surface py-2.5 pr-3 font-normal">Permission</th>
              {db.roles.map((r) => (
                <th key={r.id} className="px-2 py-2.5 text-center font-normal">
                  <span className="block font-medium text-charcoal-900">{r.name}</span>
                  <span className="block">{r.system ? 'System' : 'Custom'} · {db.users.filter((u) => u.roleId === r.id).length} users</span>
                  {editable && !r.system && r.id !== myRoleId ? (
                    <span className="mt-1 inline-flex gap-0.5">
                      <IconButton icon={Pencil} size="sm" label={`Edit ${r.name}`} onClick={() => open(r)} />
                      <IconButton
                        icon={Trash2}
                        size="sm"
                        label={`Delete ${r.name}`}
                        onClick={async () => {
                          if (await confirm({ title: `Delete ${r.name}?`, message: 'Roles with users cannot be deleted.', confirmLabel: 'Delete', tone: 'danger' })) run(() => deleteRole(r.id), 'Role deleted');
                        }}
                      />
                    </span>
                  ) : null}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {allPermissions.map((p) => (
              <tr key={p} className="border-b border-border/70">
                <td className="sticky left-0 bg-surface py-2.5 pr-3">{permissionLabels[p]}</td>
                {db.roles.map((r) => (
                  <td key={r.id} className="px-2 py-2.5 text-center">
                    {r.permissions.includes(p) ? <ShieldCheck aria-label="Allowed" size={16} className="mx-auto text-brand-700" /> : <span aria-label="Not allowed" className="text-charcoal-300">—</span>}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs text-text-muted">All roles can view records. Your own role cannot be edited. These permissions are simulated in the browser and are not a substitute for server-side authorisation.</p>
      {form ? (
        <FormDrawer<Pick<RoleInput, 'name' | 'description'>>
          key={form.record?.id ?? 'new'}
          open
          onClose={() => setForm(null)}
          eyebrow="Roles & Permissions"
          title={form.record ? `Edit ${form.record.name}` : 'New role'}
          initial={{ name: form.record?.name ?? '', description: form.record?.description ?? '' }}
          fields={[
            { name: 'name', label: 'Role name', required: true, wide: true },
            { name: 'description', label: 'Description', type: 'textarea', wide: true },
          ]}
          submitLabel="Save role"
          onSubmit={(v) => run(() => saveRole({ ...v, permissions: perms }, form.record?.id), 'Role saved') !== undefined}
        >
          {() => (
            <div>
              <p className="mb-2 text-[0.8rem] font-medium text-charcoal-700">Permissions</p>
              <div className="grid gap-2 sm:grid-cols-2">
                {allPermissions
                  .filter((p) => p !== 'billing.manage')
                  .map((p) => (
                    <Checkbox key={p} label={permissionLabels[p]} checked={perms.includes(p)} onChange={(c) => setPerms((list) => (c ? [...list, p] : list.filter((x) => x !== p)))} />
                  ))}
              </div>
              <p className="mt-2 text-xs text-text-muted">Billing permission is reserved for owners.</p>
            </div>
          )}
        </FormDrawer>
      ) : null}
    </Panel>
  );
}

/* ==================================================================== SLA rules */

function SlaSection({ db, editable }: { db: Database; editable: boolean }) {
  const run = useRun();
  const { confirm } = useFeedback();
  const [form, setForm] = useState<{ record?: SlaRule } | null>(null);
  const fields: FieldDef<SlaRuleInput>[] = [
    { name: 'name', label: 'Rule name', required: true, wide: true },
    { name: 'priority', label: 'Priority', type: 'select', required: true, options: enumOpts(priorities) },
    { name: 'appliesTo', label: 'Applies to', type: 'select', required: true, options: enumOpts(['All customers', 'Agreement customers', 'Non-agreement customers']) },
    { name: 'responseHours', label: 'Response target (hours)', type: 'number', min: 0.5, required: true },
    { name: 'resolutionHours', label: 'Resolution target (hours)', type: 'number', min: 1, required: true },
    { name: 'active', label: 'Status', type: 'checkbox', placeholder: 'Rule is active' },
  ];
  return (
    <Panel title="SLA & Service Rules" description="New service requests get their SLA due time from the active rule for their priority." actions={editable ? <Button size="sm" variant="primary" icon={Plus} onClick={() => setForm({})}>Add rule</Button> : null}>
      <ul className="divide-y divide-border">
        {db.slaRules.map((r) => (
          <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
            <span className="flex items-center gap-3">
              <StatusBadge status={r.priority} />
              <span>
                <span className="block text-sm font-medium">{r.name}</span>
                <span className="block text-xs text-text-muted">
                  Respond within {r.responseHours} h · resolve within {r.resolutionHours} h · {r.appliesTo}
                </span>
              </span>
            </span>
            <span className="flex items-center gap-1">
              <StatusBadge status={r.active ? 'Active' : 'Inactive'} />
              {editable ? (
                <>
                  <IconButton icon={Pencil} size="sm" label={`Edit ${r.name}`} onClick={() => setForm({ record: r })} />
                  <IconButton
                    icon={Trash2}
                    size="sm"
                    label={`Delete ${r.name}`}
                    onClick={async () => {
                      if (await confirm({ title: `Delete “${r.name}”?`, message: 'Existing records keep their due times. New requests at this priority fall back to the default SLA target.', confirmLabel: 'Delete', tone: 'danger' })) run(() => deleteSlaRule(r.id), 'Rule deleted');
                    }}
                  />
                </>
              ) : null}
            </span>
          </li>
        ))}
      </ul>
      {form ? (
        <FormDrawer
          key={form.record?.id ?? 'new'}
          open
          onClose={() => setForm(null)}
          eyebrow="SLA rule"
          title={form.record ? `Edit ${form.record.name}` : 'Add SLA rule'}
          initial={form.record ? { name: form.record.name, priority: form.record.priority, appliesTo: form.record.appliesTo, responseHours: form.record.responseHours, resolutionHours: form.record.resolutionHours, active: form.record.active } : { name: '', priority: 'Normal', appliesTo: 'All customers', responseHours: 8, resolutionHours: 72, active: true }}
          fields={fields}
          submitLabel="Save rule"
          onSubmit={(v) => run(() => saveSlaRule(v, form.record?.id), 'SLA rule saved') !== undefined}
        />
      ) : null}
    </Panel>
  );
}

/* ==================================================================== small sections */

function WorkflowsSection({ db, editable }: { db: Database; editable: boolean }) {
  const run = useRun();
  return (
    <Panel title="Workflows" description="Rules applied automatically as records move through their lifecycle.">
      <div className="space-y-4">
        {db.workflowRules.map((r) => (
          <Toggle key={r.id} label={r.name} description={r.description} checked={r.enabled} disabled={!editable} onChange={(v) => run(() => setWorkflowRule(r.id, v), `${r.name}: ${v ? 'on' : 'off'}`)} />
        ))}
      </div>
    </Panel>
  );
}

function NotificationsSection({ db }: { db: Database }) {
  const run = useRun();
  return (
    <Panel title="Notifications" description="In-app alerts appear under the bell. Email delivery is not connected yet, so email choices are saved but nothing is sent.">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[30rem] text-sm">
          <thead>
            <tr className="border-b border-border text-left text-xs text-charcoal-600">
              <th className="py-2.5 font-normal">Event</th>
              <th className="py-2.5 text-center font-normal">In app</th>
              <th className="py-2.5 text-center font-normal">Email (pending)</th>
            </tr>
          </thead>
          <tbody>
            {db.notificationPrefs.map((p) => (
              <tr key={p.id} className="border-b border-border/70">
                <td className="py-3">{p.event}</td>
                <td className="py-3 text-center">
                  <Checkbox label={<span className="sr-only">In app: {p.event}</span>} checked={p.inApp} onChange={(v) => run(() => setNotificationPref(p.id, { inApp: v }), 'Saved')} />
                </td>
                <td className="py-3 text-center">
                  <Checkbox label={<span className="sr-only">Email: {p.event}</span>} checked={p.email} onChange={(v) => run(() => setNotificationPref(p.id, { email: v }), 'Saved')} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}

function IntegrationsSection() {
  const items = [
    { name: 'Accounting software', text: 'Sync invoices, payments and customers with your accounting package.' },
    { name: 'Email delivery', text: 'Send quotations, invoices, invitations and alerts by email.' },
    { name: 'SMS & WhatsApp', text: 'Notify field teams and customers on their phones.' },
    { name: 'Vehicle telematics / GPS', text: 'Live team and vehicle positions on the dispatch map.' },
    { name: 'Calendar', text: 'Publish team schedules to Google or Microsoft calendars.' },
    { name: 'Document storage', text: 'Photos, evidence, logos and signed documents.' },
  ];
  return (
    <Panel title="Integrations" description="Connections to other systems. None are connected in this demo, and nothing is shown as connected until it really is.">
      <div className="grid gap-3 sm:grid-cols-2">
        {items.map((i) => (
          <Card key={i.name} className="flex items-start justify-between gap-3 p-4 shadow-none">
            <span className="flex items-start gap-3">
              <Plug aria-hidden size={18} className="mt-0.5 text-charcoal-600" />
              <span>
                <span className="block text-sm font-medium">{i.name}</span>
                <span className="block text-xs text-text-muted">{i.text}</span>
              </span>
            </span>
            <Badge tone="muted">Not available yet</Badge>
          </Card>
        ))}
      </div>
    </Panel>
  );
}

function SecuritySection({ db, editable }: { db: Database; editable: boolean }) {
  const run = useRun();
  const s = db.security;
  const [domains, setDomains] = useState(s.allowedEmailDomains);
  return (
    <Panel title="Security" description="Policies saved here are enforced once the authentication service is connected.">
      <div className="space-y-4">
        <Toggle label="Require two-factor authentication" description="All users must set up 2FA at their next sign-in." checked={s.mfaRequired} disabled={!editable} onChange={(v) => run(() => updateSecurity({ mfaRequired: v }), 'Saved')} />
        <Row icon={Clock} label="Session timeout">
          <Select aria-label="Session timeout" disabled={!editable} value={String(s.sessionTimeoutMinutes)} onChange={(e) => run(() => updateSecurity({ sessionTimeoutMinutes: Number(e.target.value) }), 'Saved')}>
            {[15, 30, 60, 240, 480].map((m) => (
              <option key={m} value={m}>
                {m < 60 ? `${m} minutes` : `${m / 60} hour${m > 60 ? 's' : ''}`}
              </option>
            ))}
          </Select>
        </Row>
        <Row icon={KeyRound} label="Minimum password length">
          <Select aria-label="Minimum password length" disabled={!editable} value={String(s.passwordMinLength)} onChange={(e) => run(() => updateSecurity({ passwordMinLength: Number(e.target.value) }), 'Saved')}>
            {[8, 10, 12, 14, 16].map((n) => (
              <option key={n} value={n}>
                {n} characters
              </option>
            ))}
          </Select>
        </Row>
        <Field label="Allowed email domains for invitations" htmlFor="sec-domains" hint="Comma-separated, e.g. yourcompany.co.za">
          <div className="flex gap-2">
            <Input id="sec-domains" disabled={!editable} value={domains} onChange={(e) => setDomains(e.target.value)} />
            {editable ? <Button disabled={domains === s.allowedEmailDomains} onClick={() => run(() => updateSecurity({ allowedEmailDomains: domains }), 'Saved')}>Save</Button> : null}
          </div>
        </Field>
      </div>
    </Panel>
  );
}

function BillingSection({ db, editable }: { db: Database; editable: boolean }) {
  const now = useNow();
  const sub = db.subscription;
  const days = trialDaysLeft(db, now);
  const activeUsers = db.users.filter((u) => u.status !== 'Suspended').length;
  const sites = db.sites.filter((s) => s.active).length;
  return (
    <div className="space-y-5">
      <Panel title="Subscription" description="Your VESPER S plan.">
        <DetailList
          items={[
            ['Plan', `${sub.plan} (provisional pricing)`],
            ['Status', <StatusBadge key="s" status={sub.status} />],
            ['Trial started', formatDate(sub.trialStartedAt)],
            ['Trial ends', `${formatDate(sub.trialEndsAt)} (${days} days left)`],
            ['Users', `${activeUsers} of ${sub.seats} included`],
            ['Sites', `${sites} of ${sub.sites} included`],
          ]}
        />
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {[
            ['Users', activeUsers, sub.seats],
            ['Sites', sites, sub.sites],
          ].map(([label, used, limit]) => (
            <div key={label as string}>
              <div className="mb-1 flex justify-between text-sm">
                <span>{label}</span>
                <span>
                  {used} / {limit}
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-mineral-100">
                <div className={cx('h-full rounded-full', (used as number) >= (limit as number) ? 'bg-amber-500' : 'bg-brand-700')} style={{ width: `${Math.min(100, ((used as number) / (limit as number)) * 100)}%` }} />
              </div>
            </div>
          ))}
        </div>
      </Panel>
      <InlineNotice title="Billing is not connected" tone="info">
        No payment details are collected and no charges are made in this demo. Plan changes and invoices from VESPER S will appear here once billing is live. {editable ? '' : 'Only owners can manage billing.'}
      </InlineNotice>
      <Panel title="Invoices from VESPER S">
        <p className="py-4 text-center text-sm text-text-muted">
          <FileText aria-hidden size={18} className="mx-auto mb-1 text-charcoal-300" />
          No invoices — you are on a free trial.
        </p>
      </Panel>
    </div>
  );
}

/* ==================================================================== page */

export function SettingsPage() {
  const db = useDb();
  const panel = usePanelParams();
  const requested = (panel.tab ?? 'general') as SectionId;
  const section = sections.find((s) => s.id === requested) ?? sections[0]!;
  const canSettings = can(db, 'settings.manage');
  const editableFor: Record<SectionId, boolean> = {
    general: canSettings,
    organisation: canSettings,
    users: can(db, 'users.manage'),
    roles: can(db, 'users.manage'),
    sla: canSettings,
    workflows: canSettings,
    notifications: true,
    integrations: false,
    security: canSettings,
    audit: false,
    billing: can(db, 'billing.manage'),
  };
  const editable = editableFor[section.id];

  return (
    <div className="space-y-5">
      <PageHeader section="Account" title="Settings" description="Manage your organisation, users, access, system preferences and integrations." />
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[16rem_minmax(0,1fr)]">
        <Card className="h-fit p-3 lg:sticky lg:top-[5.5rem]">
          <nav aria-label="Settings sections" className="space-y-0.5">
            {sections.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => panel.setTab(s.id === 'general' ? undefined : s.id)}
                aria-current={s.id === section.id ? 'page' : undefined}
                className={cx('flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-[0.92rem] transition-colors duration-150', s.id === section.id ? 'bg-brand-50 font-medium text-brand-800' : 'text-charcoal-800 hover:bg-mineral-50')}
              >
                <s.icon aria-hidden size={18} strokeWidth={1.6} />
                {s.label}
              </button>
            ))}
          </nav>
        </Card>
        <div className="min-w-0 space-y-4">
          <div>
            <h2 className="text-[1.6rem] font-light text-charcoal-900">{section.label}</h2>
            <p className="text-sm text-charcoal-700">{section.description}</p>
          </div>
          {sensitive.has(section.id) && !editable ? (
            <InlineNotice tone="warning" title="View only">
              {section.id === 'billing' ? 'Only owners can manage billing and subscription.' : 'Only owners and administrators can change these settings. Switch demo user from the “Demo data” menu to try another role.'}
            </InlineNotice>
          ) : null}
          {section.id === 'general' ? <GeneralSection db={db} editable={editable} /> : null}
          {section.id === 'organisation' ? <OrganisationSection db={db} editable={editable} /> : null}
          {section.id === 'users' ? <UsersSection db={db} editable={editable} /> : null}
          {section.id === 'roles' ? <RolesSection db={db} editable={editable} /> : null}
          {section.id === 'sla' ? <SlaSection db={db} editable={editable} /> : null}
          {section.id === 'workflows' ? <WorkflowsSection db={db} editable={editable} /> : null}
          {section.id === 'notifications' ? <NotificationsSection db={db} /> : null}
          {section.id === 'integrations' ? <IntegrationsSection /> : null}
          {section.id === 'security' ? <SecuritySection db={db} editable={editable} /> : null}
          {section.id === 'audit' ? (
            <Panel>
              <ActivityTable db={db} />
            </Panel>
          ) : null}
          {section.id === 'billing' ? <BillingSection db={db} editable={editable} /> : null}
        </div>
      </div>
    </div>
  );
}
