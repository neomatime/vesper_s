'use client';

import { FlaskConical, type LucideIcon } from 'lucide-react';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { Card, cx } from './primitives';

/** Page title block: "OPERATIONS / WORK ORDERS ——" eyebrow, light heading, description. */
export function PageHeader({
  section,
  title,
  description,
  actions,
}: {
  section: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <p className="flex items-center gap-3 text-[0.72rem] font-medium uppercase tracking-[0.18em] text-charcoal-700">
          {section} / {title}
          <span aria-hidden className="h-px w-10 bg-brand-700" />
        </p>
        <h1 className="mt-2 text-[2.1rem] font-light leading-tight tracking-tight text-charcoal-900 sm:text-[2.5rem]">{title}</h1>
        {description ? <p className="mt-1.5 max-w-3xl text-[0.95rem] text-charcoal-700">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cx('vs-skeleton rounded-lg', className)} />;
}

/** Placeholder shown while the browser data store loads (also the SSR output). */
export function PageSkeleton() {
  return (
    <div role="status" aria-label="Loading" className="space-y-5">
      <div className="space-y-3">
        <Skeleton className="h-3 w-48" />
        <Skeleton className="h-10 w-72" />
        <Skeleton className="h-4 w-[28rem] max-w-full" />
      </div>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-24 rounded-2xl" />
        ))}
      </div>
      <div className="grid gap-4 xl:grid-cols-[1fr_22rem]">
        <Skeleton className="h-96 rounded-2xl" />
        <Skeleton className="h-96 rounded-2xl" />
      </div>
      <span className="sr-only">Loading workspace data…</span>
    </div>
  );
}

export function EmptyState({ icon: Icon, title, children, action }: { icon: LucideIcon; title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 px-6 py-10 text-center">
      <Icon aria-hidden size={28} strokeWidth={1.4} className="text-charcoal-300" />
      <p className="text-sm font-medium text-charcoal-800">{title}</p>
      {children ? <div className="max-w-sm text-sm text-text-muted">{children}</div> : null}
      {action}
    </div>
  );
}

/** Small label marking content as simulated / demonstration data. */
export function DemoTag({ children = 'Demo data' }: { children?: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-md border border-dashed border-amber-300 bg-amber-50/60 px-1.5 py-0.5 text-[0.68rem] font-medium uppercase tracking-wide text-amber-800">
      <FlaskConical aria-hidden size={11} />
      {children}
    </span>
  );
}

export function Tabs<T extends string>({
  tabs,
  value,
  onChange,
  className,
}: {
  tabs: Array<{ id: T; label: string; count?: number }>;
  value: T;
  onChange: (id: T) => void;
  className?: string;
}) {
  return (
    <div role="tablist" className={cx('vs-scroll flex gap-5 overflow-x-auto border-b border-border', className)}>
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={tab.id === value}
          onClick={() => onChange(tab.id)}
          className={cx(
            '-mb-px whitespace-nowrap border-b-2 pb-2.5 pt-1 text-sm transition-colors duration-150',
            tab.id === value ? 'border-brand-700 font-medium text-brand-800' : 'border-transparent text-charcoal-600 hover:text-charcoal-900',
          )}
        >
          {tab.label}
          {tab.count !== undefined ? <span className="ml-1 text-charcoal-400">({tab.count})</span> : null}
        </button>
      ))}
    </div>
  );
}

/** Lightweight popover (menus, pickers). Closes on outside click and Escape. */
export function Popover({
  trigger,
  children,
  align = 'right',
  side = 'bottom',
  className,
}: {
  trigger: (props: { open: boolean; toggle: () => void; id: string }) => ReactNode;
  children: (close: () => void) => ReactNode;
  align?: 'left' | 'right';
  side?: 'top' | 'bottom';
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      {trigger({ open, toggle: () => setOpen((o) => !o), id })}
      {open ? (
        <div
          id={id}
          className={cx(
            'vs-pop absolute z-[60] min-w-[14rem] rounded-xl border border-border bg-surface p-1.5 shadow-floating',
            align === 'right' ? 'right-0' : 'left-0',
            side === 'top' ? 'bottom-[calc(100%+0.5rem)]' : 'top-[calc(100%+0.5rem)]',
            className,
          )}
        >
          {children(() => setOpen(false))}
        </div>
      ) : null}
    </div>
  );
}

export function MenuItem({
  icon: Icon,
  children,
  onClick,
  active,
  tone,
  disabled,
}: {
  icon?: LucideIcon;
  children: ReactNode;
  onClick: () => void;
  active?: boolean;
  tone?: 'danger';
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="menuitem"
      disabled={disabled}
      onClick={onClick}
      className={cx(
        'flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm transition-colors duration-150 disabled:opacity-40',
        active ? 'bg-brand-50 font-medium text-brand-800' : tone === 'danger' ? 'text-red-700 hover:bg-red-50' : 'text-charcoal-800 hover:bg-mineral-50',
      )}
    >
      {Icon ? <Icon aria-hidden size={17} strokeWidth={1.7} className="shrink-0" /> : null}
      {children}
    </button>
  );
}

/** Compact "label · value" list used in side panels. */
export function MiniList({ children }: { children: ReactNode }) {
  return <ul className="divide-y divide-border/70">{children}</ul>;
}

export function MiniListItem({
  icon: Icon,
  title,
  subtitle,
  meta,
  onClick,
}: {
  icon?: LucideIcon;
  title: ReactNode;
  subtitle?: ReactNode;
  meta?: ReactNode;
  onClick?: () => void;
}) {
  const body = (
    <>
      {Icon ? (
        <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
          <Icon aria-hidden size={16} strokeWidth={1.7} />
        </span>
      ) : null}
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium text-charcoal-900">{title}</span>
        {subtitle ? <span className="block truncate text-xs text-text-muted">{subtitle}</span> : null}
      </span>
      {meta ? <span className="shrink-0 text-right text-sm text-charcoal-800">{meta}</span> : null}
    </>
  );
  return (
    <li>
      {onClick ? (
        <button type="button" onClick={onClick} className="-mx-2 flex w-[calc(100%+1rem)] items-start gap-3 rounded-lg px-2 py-2.5 text-left transition-colors duration-150 hover:bg-mineral-50">
          {body}
        </button>
      ) : (
        <div className="flex items-start gap-3 py-2.5">{body}</div>
      )}
    </li>
  );
}

export function StatGrid({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx('grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-[repeat(auto-fit,minmax(11rem,1fr))]', className)}>{children}</div>;
}

export function InfoCard({ icon: Icon, title, children }: { icon: LucideIcon; title: string; children: ReactNode }) {
  return (
    <Card className="p-5">
      <div className="flex items-center gap-2">
        <Icon aria-hidden size={18} className="text-brand-700" />
        <h2 className="text-lg font-light text-charcoal-900">{title}</h2>
      </div>
      <div className="mt-3 text-sm leading-relaxed text-charcoal-700">{children}</div>
    </Card>
  );
}
