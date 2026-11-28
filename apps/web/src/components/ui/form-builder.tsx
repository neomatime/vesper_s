'use client';

import { useState, type FormEvent, type ReactNode } from 'react';
import { Drawer, useFeedback } from './overlay';
import { Button, Checkbox, DatePicker, Field, Input, Select, Textarea, cx } from './primitives';

export type FieldType =
  | 'text'
  | 'email'
  | 'tel'
  | 'number'
  | 'textarea'
  | 'select'
  | 'date'
  | 'datetime'
  | 'multiselect'
  | 'checkbox'
  | 'tags';

export interface FieldDef<V> {
  name: keyof V & string;
  label: string;
  type?: FieldType;
  options?: Array<{ value: string; label: string }>;
  required?: boolean;
  hint?: ReactNode;
  placeholder?: string;
  /** Full width in the two-column grid. */
  wide?: boolean;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  /** Allow an empty option on selects ("None"). */
  emptyLabel?: string;
  validate?: (value: unknown, values: V) => string | undefined;
}

type Values = Record<string, unknown>;

function isEmpty(value: unknown) {
  return value === undefined || value === null || value === '' || (Array.isArray(value) && value.length === 0);
}

export function validateFields<V>(fields: FieldDef<V>[], values: V) {
  const errors: Record<string, string> = {};
  for (const field of fields) {
    const value = (values as Values)[field.name];
    if (field.required && isEmpty(value)) {
      errors[field.name] = `${field.label} is required.`;
      continue;
    }
    if (field.type === 'email' && typeof value === 'string' && value && !/^\S+@\S+\.\S+$/.test(value)) {
      errors[field.name] = 'Enter a valid email address.';
    }
    if (field.type === 'number' && typeof value === 'number') {
      if (Number.isNaN(value)) errors[field.name] = 'Enter a number.';
      else if (field.min !== undefined && value < field.min) errors[field.name] = `Must be at least ${field.min}.`;
      else if (field.max !== undefined && value > field.max) errors[field.name] = `Must be at most ${field.max}.`;
    }
    const custom = field.validate?.(value, values);
    if (custom) errors[field.name] = custom;
  }
  return errors;
}

export function FieldControl<V>({
  field,
  value,
  onChange,
  error,
  idPrefix,
}: {
  field: FieldDef<V>;
  value: unknown;
  onChange: (value: unknown) => void;
  error?: string;
  idPrefix: string;
}) {
  const id = `${idPrefix}-${field.name}`;
  const common = { id, disabled: field.disabled, 'aria-invalid': Boolean(error), placeholder: field.placeholder };
  let control: ReactNode;
  switch (field.type ?? 'text') {
    case 'textarea':
      control = <Textarea {...common} value={(value as string) ?? ''} onChange={(e) => onChange(e.target.value)} />;
      break;
    case 'select':
      control = (
        <Select id={id} disabled={field.disabled} aria-invalid={Boolean(error)} value={(value as string) ?? ''} onChange={(e) => onChange(e.target.value || undefined)}>
          {field.emptyLabel !== undefined || !field.required ? <option value="">{field.emptyLabel ?? 'Select…'}</option> : <option value="" disabled>Select…</option>}
          {field.options?.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </Select>
      );
      break;
    case 'number':
      control = (
        <Input
          {...common}
          type="number"
          inputMode="decimal"
          min={field.min}
          max={field.max}
          step={field.step ?? 'any'}
          value={value === undefined || value === null || Number.isNaN(value) ? '' : String(value)}
          onChange={(e) => onChange(e.target.value === '' ? undefined : Number(e.target.value))}
        />
      );
      break;
    case 'date':
      control = <DatePicker id={id} disabled={field.disabled} aria-invalid={Boolean(error)} value={value as string | undefined} onChange={onChange} clearable={!field.required} />;
      break;
    case 'datetime':
      control = <DatePicker id={id} mode="datetime" disabled={field.disabled} aria-invalid={Boolean(error)} value={value as string | undefined} onChange={onChange} clearable={!field.required} />;
      break;
    case 'checkbox':
      control = <Checkbox checked={Boolean(value)} onChange={onChange} label={field.placeholder ?? field.label} disabled={field.disabled} />;
      break;
    case 'tags':
      control = (
        <Input
          {...common}
          value={Array.isArray(value) ? (value as string[]).join(', ') : ''}
          onChange={(e) => onChange(e.target.value.split(',').map((s) => s.trimStart()).filter((s, i, arr) => s || i === arr.length - 1))}
          onBlur={(e) => onChange(e.target.value.split(',').map((s) => s.trim()).filter(Boolean))}
        />
      );
      break;
    case 'multiselect': {
      const list = (value as string[]) ?? [];
      control = (
        <div id={id} className="flex max-h-40 flex-col gap-2 overflow-y-auto rounded-lg border border-border p-3">
          {field.options?.length ? (
            field.options.map((o) => (
              <Checkbox
                key={o.value}
                label={o.label}
                disabled={field.disabled}
                checked={list.includes(o.value)}
                onChange={(checked) => onChange(checked ? [...list, o.value] : list.filter((v) => v !== o.value))}
              />
            ))
          ) : (
            <span className="text-sm text-text-muted">No options available.</span>
          )}
        </div>
      );
      break;
    }
    default:
      control = <Input {...common} type={field.type ?? 'text'} value={(value as string) ?? ''} onChange={(e) => onChange(e.target.value)} />;
  }
  return (
    <Field label={field.label} htmlFor={id} error={error} hint={field.hint} required={field.required} className={cx(field.wide && 'sm:col-span-2')}>
      {control}
    </Field>
  );
}

/**
 * Create/edit form in a drawer. Mount with a `key` per record so state resets.
 * `onSubmit` returns true when the save succeeded (the drawer then closes).
 */
export function FormDrawer<V extends object>({
  open,
  onClose,
  title,
  eyebrow,
  initial,
  fields,
  onSubmit,
  submitLabel = 'Save',
  children,
  width,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  eyebrow?: string;
  initial: V;
  fields: FieldDef<V>[] | ((values: V) => FieldDef<V>[]);
  onSubmit: (values: V) => boolean;
  submitLabel?: string;
  /** Extra content rendered under the fields (e.g. line-item editor). */
  children?: (values: V, set: (patch: Partial<V>) => void) => ReactNode;
  width?: 'md' | 'lg';
}) {
  const [values, setValues] = useState<V>(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [dirty, setDirty] = useState(false);
  const { confirm } = useFeedback();
  const list = typeof fields === 'function' ? fields(values) : fields;
  const idPrefix = `f-${title.replace(/\W+/g, '-').toLowerCase()}`;

  const set = (patch: Partial<V>) => {
    setValues((v) => ({ ...v, ...patch }));
    setDirty(true);
    setErrors((e) => {
      const next = { ...e };
      Object.keys(patch).forEach((k) => delete next[k]);
      return next;
    });
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const found = validateFields(list, values);
    setErrors(found);
    if (Object.keys(found).length) {
      const first = Object.keys(found)[0];
      document.getElementById(`${idPrefix}-${first}`)?.focus();
      return;
    }
    if (onSubmit(values)) onClose();
  };

  const requestClose = async () => {
    if (
      dirty &&
      !(await confirm({ title: 'Discard changes?', message: 'Your unsaved changes will be lost.', confirmLabel: 'Discard', tone: 'danger' }))
    ) {
      return;
    }
    onClose();
  };

  return (
    <Drawer
      open={open}
      onClose={requestClose}
      title={title}
      eyebrow={eyebrow}
      width={width}
      footer={
        <>
          <Button onClick={requestClose}>Cancel</Button>
          <Button variant="primary" type="submit" form={idPrefix}>
            {submitLabel}
          </Button>
        </>
      }
    >
      <form id={idPrefix} onSubmit={submit} noValidate className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {list.map((field) => (
          <FieldControl
            key={field.name}
            field={field}
            idPrefix={idPrefix}
            value={(values as Values)[field.name]}
            error={errors[field.name]}
            onChange={(value) => set({ [field.name]: value } as Partial<V>)}
          />
        ))}
        {children ? <div className="sm:col-span-2">{children(values, set)}</div> : null}
        {Object.keys(errors).length ? (
          <p role="alert" className="text-sm text-red-600 sm:col-span-2">
            Please fix the highlighted fields.
          </p>
        ) : null}
      </form>
    </Drawer>
  );
}

export const opts = <T extends { id: string }>(list: T[], label: (item: T) => string) =>
  list.map((item) => ({ value: item.id, label: label(item) }));

export const enumOpts = (values: readonly string[]) => values.map((v) => ({ value: v, label: v }));
