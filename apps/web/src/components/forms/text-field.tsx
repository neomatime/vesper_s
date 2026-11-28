import type { InputHTMLAttributes } from 'react';

export function TextField({
  label,
  name,
  hint,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label: string; name: string; hint?: string }) {
  const id = `field-${name}`;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-text">
        {label}
      </label>
      <input
        id={id}
        name={name}
        className="rounded-md border border-border-strong bg-surface px-3 py-2.5 text-sm text-text placeholder:text-text-subtle focus:border-brand-600 focus:outline-none"
        {...props}
      />
      {hint ? <p className="text-xs text-text-subtle">{hint}</p> : null}
    </div>
  );
}
