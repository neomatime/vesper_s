import type { ReactNode } from 'react';

export function PageHeader({
  breadcrumb,
  title,
  description,
  actions,
}: {
  breadcrumb: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="flex items-center gap-3 text-xs font-medium uppercase tracking-[0.2em] text-text-muted">
          {breadcrumb}
          <span aria-hidden className="h-px w-10 bg-brand-600" />
        </p>
        <h1 className="mt-3 text-4xl text-text">{title}</h1>
        {description ? <p className="mt-2 max-w-3xl text-text-muted">{description}</p> : null}
      </div>
      {actions}
    </div>
  );
}
