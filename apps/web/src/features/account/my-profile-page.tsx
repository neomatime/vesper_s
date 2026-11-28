'use client';

import { Bell, KeyRound, Laptop, Lock, MonitorSmartphone, Pencil, ShieldCheck, SlidersHorizontal, UserRound, History } from 'lucide-react';
import { useState } from 'react';
import { FormDrawer, type FieldDef } from '@/components/ui/form-builder';
import { PageHeader } from '@/components/ui/layout';
import { InlineNotice, useRun } from '@/components/ui/overlay';
import { Avatar, Badge, Button, ButtonLink, Card, DetailList, Panel, Toggle, cx } from '@/components/ui/primitives';
import { setNotificationPref, updateMyProfile } from '@/data/actions';
import { formatDate, formatDateTime } from '@/data/format';
import { byId, currentRole, currentUser, siteName } from '@/data/selectors';
import type { PermissionKey } from '@/data/types';
import { useDb } from '@/hooks/use-workspace';

export const permissionLabels: Record<PermissionKey, string> = {
  'requests.manage': 'Service requests',
  'workorders.manage': 'Work orders',
  'dispatch.manage': 'Dispatch & scheduling',
  'commercial.manage': 'Quotations, agreements & customers',
  'finance.manage': 'Invoices & payments',
  'resources.manage': 'Teams, technicians, equipment & stock',
  'inventory.adjust': 'Stock adjustments & reversals',
  'reports.manage': 'Saved reports',
  'settings.manage': 'Organisation settings & sites',
  'users.manage': 'Users, roles & access',
  'billing.manage': 'Billing & subscription',
};

const sections = [
  { id: 'profile', label: 'My Profile', icon: UserRound },
  { id: 'security', label: 'Security & Sign-In', icon: Lock },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'preferences', label: 'Preferences', icon: SlidersHorizontal },
  { id: 'sessions', label: 'Active Sessions', icon: MonitorSmartphone },
];

export function MyProfilePage() {
  const db = useDb();
  const run = useRun();
  const [editing, setEditing] = useState(false);
  const [active, setActive] = useState('profile');
  const user = currentUser(db);
  const role = currentRole(db);
  const myActivity = db.activity.filter((a) => a.userId === user.id);

  const go = (id: string) => {
    setActive(id);
    document.getElementById(`section-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const fields: FieldDef<{ name: string; jobTitle: string; phone: string }>[] = [
    { name: 'name', label: 'Full name', required: true, wide: true },
    { name: 'jobTitle', label: 'Job title', required: true },
    { name: 'phone', label: 'Phone number', type: 'tel' },
  ];

  return (
    <div className="space-y-5">
      <PageHeader section="Account" title="My Profile" description="View and manage your personal information, preferences and account security." />
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[15rem_minmax(0,1fr)]">
        <Card className="h-fit p-3 lg:sticky lg:top-[5.5rem]">
          <nav aria-label="Profile sections" className="space-y-0.5">
            {sections.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => go(s.id)}
                aria-current={active === s.id ? 'true' : undefined}
                className={cx('flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-[0.92rem] transition-colors duration-150', active === s.id ? 'bg-brand-50 font-medium text-brand-800' : 'text-charcoal-800 hover:bg-mineral-50')}
              >
                <s.icon aria-hidden size={18} strokeWidth={1.6} />
                {s.label}
              </button>
            ))}
          </nav>
        </Card>

        <div className="grid min-w-0 grid-cols-1 gap-5 2xl:grid-cols-2">
          <Panel title="Profile Information" description="Your personal details and contact information." actions={<Button size="sm" icon={Pencil} onClick={() => setEditing(true)}>Edit</Button>}>
            <div id="section-profile" className="flex scroll-mt-28 flex-wrap items-start gap-6">
              <Avatar name={user.name} size="lg" />
              <DetailList
                className="min-w-0 flex-1"
                items={[
                  ['Full name', user.name],
                  ['Job title', user.jobTitle],
                  ['Email address', user.email],
                  ['Phone number', user.phone],
                ]}
              />
            </div>
            <p className="mt-4 text-xs text-text-muted">Your sign-in email is managed by an administrator. Profile photos need file storage, which is not connected yet.</p>
          </Panel>

          <Panel title="Role & Access" description="Your role, permissions and data access in VESPER S.">
            <DetailList
              className="sm:grid-cols-1"
              items={[
                ['Role', <Badge key="r" tone="brand">{role?.name ?? '—'}</Badge>],
                ['Sites', user.siteIds.length ? user.siteIds.map((id) => siteName(db, id)).join(', ') : 'All sites'],
                [
                  'Permissions',
                  <span key="p" className="flex flex-wrap gap-1.5">
                    {role?.permissions.length ? role.permissions.map((p) => <Badge key={p}>{permissionLabels[p]}</Badge>) : 'View only'}
                  </span>,
                ],
              ]}
            />
            <InlineNotice className="mt-4">You can’t change your own role or permissions. Ask an owner or administrator. In this demo, permissions are simulated in the browser; the API will enforce them.</InlineNotice>
          </Panel>

          <Panel title="Security & Sign-In" description="Password, two-factor authentication and account recovery.">
            <div id="section-security" className="scroll-mt-28 space-y-3">
              {[
                { icon: KeyRound, title: 'Password', text: 'Change your account password.' },
                { icon: ShieldCheck, title: 'Two-factor authentication', text: db.security.mfaRequired ? 'Required by your organisation.' : 'Optional for your organisation.' },
                { icon: Lock, title: 'Recovery options', text: 'Backup codes and recovery email.' },
              ].map((row) => (
                <div key={row.title} className="flex items-center justify-between gap-3 border-b border-border/70 pb-3 last:border-0">
                  <span className="flex items-start gap-3">
                    <row.icon aria-hidden size={20} strokeWidth={1.6} className="mt-0.5 text-charcoal-700" />
                    <span>
                      <span className="block text-sm font-medium">{row.title}</span>
                      <span className="block text-xs text-text-muted">{row.text}</span>
                    </span>
                  </span>
                  <Badge tone="muted">Not connected</Badge>
                </div>
              ))}
            </div>
            <p className="mt-2 text-xs text-text-muted">Sign-in security is managed by the authentication service, which is not connected in this demo. Nothing here changes a real password.</p>
          </Panel>

          <Panel title="Notification Preferences" description="Choose which in-app alerts you see.">
            <div id="section-notifications" className="scroll-mt-28 space-y-3.5">
              {db.notificationPrefs.slice(0, 6).map((p) => (
                <Toggle key={p.id} label={p.event} checked={p.inApp} onChange={(v) => run(() => setNotificationPref(p.id, { inApp: v }), 'Preference saved')} />
              ))}
            </div>
            <p className="mt-3 text-xs text-text-muted">Email delivery is configured under Settings → Notifications and is not connected yet.</p>
          </Panel>

          <Panel title="Preferences" description="Regional display settings for your organisation.">
            <div id="section-preferences" className="scroll-mt-28">
              <DetailList
                items={[
                  ['Language', db.organisation.language],
                  ['Time zone', db.organisation.timezone],
                  ['Date format', db.organisation.dateFormat],
                  ['Time format', db.organisation.timeFormat],
                ]}
              />
              <p className="mt-3 text-xs text-text-muted">These are set for the whole organisation in Settings → General. Personal overrides will follow with user accounts.</p>
            </div>
          </Panel>

          <Panel title="Activity Summary" description="A quick view of your recent account activity." actions={<ButtonLink size="sm" href="/activity-history" icon={History}>View Activity History</ButtonLink>}>
            <div id="section-sessions" className="grid scroll-mt-28 gap-3 sm:grid-cols-3">
              {[
                { icon: History, label: 'Your actions recorded', value: String(myActivity.length), sub: myActivity[0] ? `Latest ${formatDateTime(myActivity[0].at)}` : 'None yet' },
                { icon: Laptop, label: 'Active sessions', value: '—', sub: 'Session tracking needs the auth service' },
                { icon: UserRound, label: 'Member since', value: formatDate(byId(db.users, user.id)?.createdAt), sub: 'Demo workspace' },
              ].map((s) => (
                <div key={s.label} className="rounded-xl bg-mineral-50 p-3.5">
                  <p className="flex items-center gap-2 text-xs text-charcoal-700">
                    <s.icon aria-hidden size={15} /> {s.label}
                  </p>
                  <p className="mt-1.5 text-xl font-light text-charcoal-900">{s.value}</p>
                  <p className="text-xs text-text-muted">{s.sub}</p>
                </div>
              ))}
            </div>
          </Panel>
        </div>
      </div>
      {editing ? (
        <FormDrawer
          open
          onClose={() => setEditing(false)}
          eyebrow="My profile"
          title="Edit profile"
          initial={{ name: user.name, jobTitle: user.jobTitle, phone: user.phone }}
          fields={fields}
          submitLabel="Save changes"
          onSubmit={(v) => run(() => updateMyProfile(v), 'Profile updated') !== undefined}
        />
      ) : null}
    </div>
  );
}
