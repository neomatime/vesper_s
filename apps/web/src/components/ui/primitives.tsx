'use client';

import { cx } from '@vesper-s/ui-web';
import { ArrowDown, ArrowUp, type LucideIcon } from 'lucide-react';
import Link from 'next/link';
import {
  forwardRef,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  type TextareaHTMLAttributes,
} from 'react';

export { cx };
export { Select, DatePicker } from './pickers';

/* ==================================================================== buttons */

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline';

const buttonBase =
  'inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg font-medium transition-[background-color,border-color,color,box-shadow,transform] duration-150 active:translate-y-px disabled:pointer-events-none disabled:opacity-45';
const buttonVariants: Record<ButtonVariant, string> = {
  primary: 'bg-brand-800 text-white shadow-subtle hover:bg-brand-900',
  secondary: 'border border-border bg-surface text-charcoal-800 shadow-subtle hover:border-border-strong hover:bg-mineral-50',
  outline: 'border border-brand-200 bg-surface text-brand-800 hover:border-brand-400 hover:bg-brand-50',
  ghost: 'text-charcoal-700 hover:bg-mineral-100',
  danger: 'border border-red-200 bg-surface text-danger hover:bg-danger-surface',
};
const buttonSizes = {
  xs: 'h-7 px-2.5 text-xs',
  sm: 'h-8 px-3 text-[0.8rem]',
  md: 'h-9.5 px-4 text-sm',
};

export function buttonClass(variant: ButtonVariant = 'secondary', size: keyof typeof buttonSizes = 'md', className?: string) {
  return cx(buttonBase, buttonVariants[variant], buttonSizes[size], className);
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: keyof typeof buttonSizes;
  icon?: LucideIcon;
  iconRight?: LucideIcon;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'secondary', size = 'md', icon: Icon, iconRight: IconRight, className, children, type = 'button', ...props },
  ref,
) {
  const iconSize = size === 'md' ? 16 : 14;
  return (
    <button ref={ref} type={type} className={buttonClass(variant, size, className)} {...props}>
      {Icon ? <Icon aria-hidden size={iconSize} strokeWidth={1.8} /> : null}
      {children}
      {IconRight ? <IconRight aria-hidden size={iconSize} strokeWidth={1.8} /> : null}
    </button>
  );
});

export function ButtonLink({
  href,
  variant = 'secondary',
  size = 'md',
  icon: Icon,
  iconRight: IconRight,
  className,
  children,
}: {
  href: string;
  variant?: ButtonVariant;
  size?: keyof typeof buttonSizes;
  icon?: LucideIcon;
  iconRight?: LucideIcon;
  className?: string;
  children: ReactNode;
}) {
  const iconSize = size === 'md' ? 16 : 14;
  return (
    <Link href={href} className={buttonClass(variant, size, className)}>
      {Icon ? <Icon aria-hidden size={iconSize} strokeWidth={1.8} /> : null}
      {children}
      {IconRight ? <IconRight aria-hidden size={iconSize} strokeWidth={1.8} /> : null}
    </Link>
  );
}

export function IconButton({
  icon: Icon,
  label,
  className,
  size = 'md',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { icon: LucideIcon; label: string; size?: 'sm' | 'md' }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cx(
        'inline-flex shrink-0 items-center justify-center rounded-lg text-charcoal-600 transition-colors duration-150 hover:bg-mineral-100 hover:text-charcoal-900 disabled:opacity-40',
        size === 'md' ? 'h-9 w-9' : 'h-7 w-7',
        className,
      )}
      {...props}
    >
      <Icon aria-hidden size={size === 'md' ? 18 : 15} strokeWidth={1.7} />
    </button>
  );
}

/* ==================================================================== badges */

export type Tone = 'neutral' | 'success' | 'warning' | 'danger' | 'info' | 'brand' | 'muted';

const toneClasses: Record<Tone, string> = {
  neutral: 'bg-mineral-100 text-charcoal-700',
  success: 'bg-brand-50 text-brand-800',
  brand: 'bg-brand-100 text-brand-900',
  warning: 'bg-amber-50 text-amber-700',
  danger: 'bg-red-50 text-red-700',
  info: 'bg-sky-50 text-sky-700',
  muted: 'bg-mineral-50 text-charcoal-500',
};

export function Badge({ tone = 'neutral', className, children }: { tone?: Tone; className?: string; children: ReactNode }) {
  return (
    <span className={cx('inline-flex items-center gap-1 whitespace-nowrap rounded-md px-2 py-0.5 text-xs font-medium', toneClasses[tone], className)}>
      {children}
    </span>
  );
}

const statusTones: Record<string, Tone> = {
  // generic
  Active: 'success',
  Inactive: 'muted',
  Prospect: 'info',
  'On hold': 'warning',
  Draft: 'neutral',
  Archived: 'muted',
  // requests / work orders
  New: 'info',
  Triage: 'info',
  Assessment: 'info',
  'Awaiting Quotation': 'warning',
  'Awaiting Approval': 'warning',
  'Awaiting Parts': 'warning',
  Approved: 'brand',
  Scheduled: 'success',
  Ready: 'success',
  'In Progress': 'success',
  Completed: 'brand',
  Verified: 'brand',
  Closed: 'muted',
  Cancelled: 'muted',
  // priority
  Urgent: 'danger',
  High: 'warning',
  Normal: 'success',
  Low: 'neutral',
  // quotes / invoices
  Sent: 'info',
  Accepted: 'brand',
  Declined: 'danger',
  Expired: 'muted',
  Withdrawn: 'muted',
  Issued: 'info',
  Unpaid: 'info',
  'Partially paid': 'warning',
  Paid: 'brand',
  Overdue: 'danger',
  Void: 'muted',
  Recorded: 'brand',
  // agreements
  Expiring: 'warning',
  Suspended: 'danger',
  Terminated: 'muted',
  // SLA
  'On track': 'success',
  'At risk': 'warning',
  Breached: 'danger',
  Met: 'brand',
  Missed: 'danger',
  // resources
  'On Site': 'success',
  'In Transit': 'info',
  Available: 'brand',
  'Off Duty': 'muted',
  'On Leave': 'warning',
  Operational: 'success',
  'Under Repair': 'warning',
  'Out of Service': 'danger',
  Decommissioned: 'muted',
  Limited: 'warning',
  'In stock': 'success',
  'Low stock': 'warning',
  'Out of stock': 'danger',
  'Pending vetting': 'warning',
  Open: 'info',
  Invited: 'info',
  Trial: 'info',
  Critical: 'danger',
  Medium: 'neutral',
};

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  return (
    <Badge tone={statusTones[status] ?? 'neutral'} className={className}>
      {status}
    </Badge>
  );
}

export function Trend({ value, goodWhenDown = false }: { value: number; goodWhenDown?: boolean }) {
  if (!Number.isFinite(value) || value === 0) return null;
  const up = value > 0;
  const good = goodWhenDown ? !up : up;
  return (
    <span className={cx('inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-xs font-medium', good ? 'bg-brand-50 text-brand-800' : 'bg-red-50 text-red-700')}>
      {up ? <ArrowUp aria-hidden size={12} /> : <ArrowDown aria-hidden size={12} />}
      {Math.abs(Math.round(value))}%
    </span>
  );
}

/* ==================================================================== cards */

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cx('rounded-2xl border border-black/[0.04] bg-surface shadow-[0_1px_2px_rgba(16,24,20,0.04),0_8px_24px_-12px_rgba(16,24,20,0.08)]', className)} {...props} />;
}

export function Panel({
  title,
  description,
  actions,
  className,
  bodyClassName,
  children,
}: {
  title?: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  className?: string;
  bodyClassName?: string;
  children: ReactNode;
}) {
  return (
    <Card className={cx('flex min-w-0 flex-col', className)}>
      {title || actions ? (
        <div className="flex flex-wrap items-start justify-between gap-3 px-5 pt-4.5">
          <div className="min-w-0">
            {title ? <h2 className="text-[1.2rem] font-light text-charcoal-900">{title}</h2> : null}
            {description ? <p className="mt-0.5 text-sm text-text-muted">{description}</p> : null}
          </div>
          {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
        </div>
      ) : null}
      <div className={cx('min-w-0 flex-1 px-5 pb-5 pt-3', bodyClassName)}>{children}</div>
    </Card>
  );
}

export function KpiCard({
  icon: Icon,
  label,
  value,
  trend,
  hint,
  tone = 'brand',
  onClick,
}: {
  icon: LucideIcon;
  label: string;
  value: ReactNode;
  trend?: ReactNode;
  hint?: ReactNode;
  tone?: 'brand' | 'danger' | 'warning';
  onClick?: () => void;
}) {
  const content = (
    <>
      <Icon aria-hidden size={24} strokeWidth={1.5} className={cx('mt-0.5 shrink-0', tone === 'danger' ? 'text-red-600' : tone === 'warning' ? 'text-amber-600' : 'text-brand-700')} />
      <div className="min-w-0">
        <p className="truncate text-sm text-charcoal-700">{label}</p>
        <div className="mt-1 flex flex-wrap items-center gap-2">
          <span className="text-[1.75rem] font-light leading-none tracking-tight text-charcoal-900">{value}</span>
          {trend}
        </div>
        {hint ? <p className="mt-1.5 truncate text-xs text-text-muted">{hint}</p> : null}
      </div>
    </>
  );
  const className = 'flex w-full items-start gap-3.5 p-4.5 text-left';
  return (
    <Card className={cx(onClick && 'transition-shadow duration-150 hover:shadow-card')}>
      {onClick ? (
        <button type="button" onClick={onClick} className={cx(className, 'rounded-2xl')}>
          {content}
        </button>
      ) : (
        <div className={className}>{content}</div>
      )}
    </Card>
  );
}

export function ProgressBar({ value, tone = 'brand', className }: { value: number; tone?: 'brand' | 'warning' | 'danger'; className?: string }) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div className={cx('h-1.5 w-full overflow-hidden rounded-full bg-mineral-100', className)} role="progressbar" aria-valuenow={clamped} aria-valuemin={0} aria-valuemax={100}>
      <div
        className={cx('h-full rounded-full transition-[width] duration-300', tone === 'danger' ? 'bg-red-500' : tone === 'warning' ? 'bg-amber-500' : 'bg-brand-700')}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}

/** Definition list used in detail drawers. */
export function DetailList({ items, className }: { items: Array<[string, ReactNode]>; className?: string }) {
  return (
    <dl className={cx('grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2', className)}>
      {items.map(([label, value]) => (
        <div key={label} className="min-w-0">
          <dt className="text-[0.7rem] font-medium uppercase tracking-[0.12em] text-text-muted">{label}</dt>
          <dd className="mt-0.5 break-words text-sm text-charcoal-900">{value || '—'}</dd>
        </div>
      ))}
    </dl>
  );
}

export function SectionTitle({ children, actions }: { children: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-2.5 mt-6 flex items-center justify-between gap-3 first:mt-0">
      <h3 className="text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-charcoal-600">{children}</h3>
      {actions}
    </div>
  );
}

export function Avatar({ name, size = 'md' }: { name: string; size?: 'sm' | 'md' | 'lg' }) {
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();
  return (
    <span
      aria-hidden
      className={cx(
        'inline-flex shrink-0 items-center justify-center rounded-full bg-mineral-100 font-medium text-charcoal-800',
        size === 'sm' ? 'h-7 w-7 text-[0.7rem]' : size === 'lg' ? 'h-16 w-16 text-xl' : 'h-10 w-10 text-sm',
      )}
    >
      {initials}
    </span>
  );
}

/* ==================================================================== form controls */

const controlBase =
  'w-full rounded-lg border border-border bg-surface px-3 text-sm text-charcoal-900 shadow-subtle transition-[border-color,box-shadow] duration-150 placeholder:text-charcoal-400 hover:border-border-strong focus:border-brand-500 focus:outline-none focus:ring-3 focus:ring-brand-100 disabled:cursor-not-allowed disabled:bg-mineral-50 disabled:text-charcoal-500 aria-[invalid=true]:border-red-400';

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(function Input({ className, ...props }, ref) {
  return <input ref={ref} className={cx(controlBase, 'h-9.5', className)} {...props} />;
});

export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cx(controlBase, 'min-h-20 py-2', className)} {...props} />;
}

export function Field({
  label,
  htmlFor,
  error,
  hint,
  required,
  className,
  children,
}: {
  label: string;
  htmlFor?: string;
  error?: string;
  hint?: ReactNode;
  required?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cx('flex min-w-0 flex-col gap-1.5', className)}>
      <label htmlFor={htmlFor} className="text-[0.8rem] font-medium text-charcoal-700">
        {label}
        {required ? <span className="text-red-600"> *</span> : null}
      </label>
      {children}
      {error ? (
        <p role="alert" className="text-xs text-red-600">
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs text-text-muted">{hint}</p>
      ) : null}
    </div>
  );
}

export function Toggle({
  checked,
  onChange,
  label,
  disabled,
  description,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
  disabled?: boolean;
  description?: ReactNode;
}) {
  return (
    <label className={cx('flex items-start justify-between gap-4', disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer')}>
      <span className="min-w-0">
        <span className="block text-sm text-charcoal-900">{label}</span>
        {description ? <span className="mt-0.5 block text-xs text-text-muted">{description}</span> : null}
      </span>
      <span className="relative mt-0.5 inline-flex shrink-0">
        <input type="checkbox" role="switch" className="peer sr-only" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
        <span className="h-5.5 w-9.5 rounded-full bg-mineral-300 transition-colors duration-150 peer-checked:bg-brand-700 peer-focus-visible:ring-3 peer-focus-visible:ring-brand-200" />
        <span className="absolute left-0.5 top-0.5 h-4.5 w-4.5 rounded-full bg-white shadow transition-transform duration-150 peer-checked:translate-x-4" />
      </span>
    </label>
  );
}

export function Checkbox({ checked, onChange, label, disabled }: { checked: boolean; onChange: (v: boolean) => void; label: ReactNode; disabled?: boolean }) {
  return (
    <label className={cx('inline-flex items-center gap-2 text-sm text-charcoal-800', disabled ? 'opacity-50' : 'cursor-pointer')}>
      <input type="checkbox" className="h-4 w-4 rounded border-border accent-brand-700" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
      {label}
    </label>
  );
}
