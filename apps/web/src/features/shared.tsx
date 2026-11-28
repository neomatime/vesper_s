'use client';

import { CircleCheck, Clock, Sparkles, type LucideIcon } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { DemoTag } from '@/components/ui/layout';
import { Badge, Card, buttonClass, cx } from '@/components/ui/primitives';
import { formatDuration, formatRelativeDay, timeAgo } from '@/data/format';
import { byId, slaState, userName } from '@/data/selectors';
import type { Database, Priority } from '@/data/types';

export const priorityAccent = (priority: Priority) =>
  ({ Urgent: 'bg-red-600', High: 'bg-amber-500', Normal: 'bg-brand-600', Low: 'bg-mineral-300' })[priority];

export const priorityRank = (priority: Priority) => ({ Urgent: 0, High: 1, Normal: 2, Low: 3 })[priority];

/** Inline link to another record (opens its detail panel). */
export function RecordLink({ href, children, className }: { href: string; children: ReactNode; className?: string }) {
  return (
    <Link href={href} onClick={(e) => e.stopPropagation()} className={cx('font-medium text-brand-800 underline-offset-2 hover:underline', className)}>
      {children}
    </Link>
  );
}

/** Site / customer two-line cell. */
export function SiteCell({ db, siteId }: { db: Database; siteId?: string }) {
  const site = byId(db.sites, siteId);
  const customer = byId(db.customers, site?.customerId);
  return (
    <div className="min-w-0">
      <p className="truncate font-medium text-charcoal-900">{site?.name ?? '—'}</p>
      <p className="truncate text-xs text-text-muted">{customer?.name}</p>
    </div>
  );
}

/** SLA countdown: red when at risk/breached, a date otherwise, tick when met. */
export function SlaCell({ dueAt, finishedAt, now }: { dueAt: string; finishedAt?: string; now: Date }) {
  const state = slaState(dueAt, finishedAt, now);
  if (state === 'Met') {
    return (
      <span className="inline-flex items-center gap-1.5 text-charcoal-700">
        <CircleCheck aria-hidden size={15} className="text-brand-700" /> Met
      </span>
    );
  }
  if (state === 'Missed') return <Badge tone="danger">Missed</Badge>;
  const remaining = new Date(dueAt).getTime() - now.getTime();
  if (state === 'Breached') {
    return (
      <span className="inline-flex items-center gap-1.5 font-medium text-red-700">
        <Clock aria-hidden size={15} /> {formatDuration(remaining)} over
      </span>
    );
  }
  if (state === 'At risk') {
    return (
      <span className="inline-flex items-center gap-1.5 font-medium text-red-600">
        <Clock aria-hidden size={15} /> {formatDuration(remaining)}
      </span>
    );
  }
  return <span className="whitespace-nowrap text-charcoal-700">{formatRelativeDay(dueAt, now)}</span>;
}

/** Rule-based insight panel ("VESPER Intelligence"). Never presented as AI output. */
export function InsightPanel({
  message,
  action,
  icon: Icon = Sparkles,
}: {
  message: ReactNode;
  action?: { label: string; href: string };
  icon?: LucideIcon;
}) {
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-[1.2rem] font-light text-charcoal-900">
          <Icon aria-hidden size={20} className="text-brand-700" />
          VESPER Intelligence
        </h2>
        <Badge tone="success">Rule-based</Badge>
      </div>
      <div className="mt-3 rounded-xl bg-mineral-50 p-4 text-[0.92rem] leading-relaxed text-charcoal-800">{message}</div>
      {action ? (
        <Link href={action.href} className={buttonClass('primary', 'md', 'mt-3 w-full')}>
          {action.label}
        </Link>
      ) : null}
      <p className="mt-2 text-[0.7rem] text-text-muted">Calculated from your current records using fixed rules — no AI model is involved.</p>
    </Card>
  );
}

export function ActivityFeed({ db, entityId, limit = 12 }: { db: Database; entityId: string; limit?: number }) {
  const items = db.activity.filter((a) => a.entityId === entityId).slice(0, limit);
  if (items.length === 0) return <p className="text-sm text-text-muted">No recorded activity yet. Actions taken in this workspace appear here.</p>;
  return (
    <ol className="space-y-3">
      {items.map((a) => (
        <li key={a.id} className="flex gap-3 text-sm">
          <span aria-hidden className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand-600" />
          <div className="min-w-0">
            <p className="text-charcoal-900">
              <span className="font-medium">{a.action}</span> · {a.summary}
            </p>
            <p className="text-xs text-text-muted">
              {userName(db, a.userId)} · {timeAgo(a.at)}
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}

export function SimulatedNotice({ children }: { children: ReactNode }) {
  return (
    <p className="mt-2 flex items-start gap-2 text-[0.72rem] leading-relaxed text-text-muted">
      <DemoTag>Simulated</DemoTag>
      <span>{children}</span>
    </p>
  );
}

export const siteOptions = (db: Database) =>
  db.sites.filter((s) => s.active).map((s) => ({ value: s.id, label: `${s.name} — ${byId(db.customers, s.customerId)?.name ?? ''}` }));

export const customerOptions = (db: Database) => db.customers.map((c) => ({ value: c.id, label: c.name }));

export const equipmentOptions = (db: Database, siteId?: string) =>
  db.equipment.filter((e) => !siteId || e.siteId === siteId).map((e) => ({ value: e.id, label: `${e.tag} — ${e.name}` }));

export const teamOptions = (db: Database) => db.teams.map((t) => ({ value: t.id, label: `${t.name} — ${t.specialty}` }));

export const userOptions = (db: Database) => db.users.filter((u) => u.status === 'Active').map((u) => ({ value: u.id, label: u.name }));
