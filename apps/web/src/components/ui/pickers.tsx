'use client';

/**
 * VESPER-styled dropdown (listbox) and date / date-time pickers.
 *
 * These replace the browser's native <select> and date inputs everywhere so menus and
 * calendars match the product design. Panels render in a portal with fixed positioning,
 * so they are never clipped by drawers, modals or scrolling tables, and flip upward when
 * there is no room below.
 */
import { cx } from '@vesper-s/ui-web';
import { CalendarDays, Check, ChevronDown, ChevronLeft, ChevronRight, Clock } from 'lucide-react';
import {
  Children,
  Fragment,
  isValidElement,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
  type RefObject,
} from 'react';
import { createPortal } from 'react-dom';

/* ==================================================================== floating panel */

function Floating({
  anchor,
  open,
  onClose,
  children,
  matchWidth = true,
  className,
}: {
  anchor: RefObject<HTMLElement | null>;
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  matchWidth?: boolean;
  className?: string;
}) {
  const panel = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useLayoutEffect(() => {
    if (!open) return;
    const place = () => {
      const a = anchor.current;
      const p = panel.current;
      if (!a || !p) return;
      const rect = a.getBoundingClientRect();
      const height = p.offsetHeight;
      const below = window.innerHeight - rect.bottom;
      const up = below < height + 12 && rect.top > below;
      p.style.top = `${up ? Math.max(8, rect.top - height - 6) : rect.bottom + 6}px`;
      const width = matchWidth ? rect.width : p.offsetWidth;
      if (matchWidth) p.style.minWidth = `${rect.width}px`;
      p.style.left = `${Math.max(8, Math.min(rect.left, window.innerWidth - width - 8))}px`;
    };
    place();
    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, true);
    return () => {
      window.removeEventListener('resize', place);
      window.removeEventListener('scroll', place, true);
    };
  }, [open, anchor, matchWidth]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node;
      if (panel.current?.contains(t) || anchor.current?.contains(t)) return;
      onCloseRef.current();
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open, anchor]);

  if (!open || typeof document === 'undefined') return null;
  return createPortal(
    <div
      ref={panel}
      className={cx('vs-pop fixed z-[95] rounded-xl border border-border bg-surface p-1.5 shadow-floating', className)}
      // Keep clicks inside the panel from closing the drawer/modal underneath.
      onMouseDown={(e) => e.stopPropagation()}
    >
      {children}
    </div>,
    document.body,
  );
}

const triggerClass =
  'flex h-9.5 items-center gap-2 rounded-lg border border-border bg-surface px-3 text-left text-sm text-charcoal-900 shadow-subtle transition-[border-color,box-shadow] duration-150 hover:border-border-strong focus:border-brand-500 focus:outline-none focus:ring-3 focus:ring-brand-100 disabled:cursor-not-allowed disabled:bg-mineral-50 disabled:text-charcoal-500 aria-[invalid=true]:border-red-400 data-[invalid=true]:border-red-400';

/* ==================================================================== select */

interface Option {
  value: string;
  label: string;
  disabled: boolean;
}

function textOf(node: ReactNode): string {
  return Children.toArray(node)
    .map((c) => (typeof c === 'string' || typeof c === 'number' ? String(c) : isValidElement(c) ? textOf((c.props as { children?: ReactNode }).children) : ''))
    .join('');
}

function collectOptions(children: ReactNode, out: Option[] = []): Option[] {
  Children.forEach(children, (child) => {
    if (!isValidElement(child)) return;
    const el = child as ReactElement<{ value?: string | number; children?: ReactNode; disabled?: boolean }>;
    if (el.type === Fragment) return collectOptions(el.props.children, out);
    if (el.type === 'option') {
      out.push({ value: String(el.props.value ?? ''), label: textOf(el.props.children), disabled: Boolean(el.props.disabled) });
    }
  });
  return out;
}

export interface SelectProps {
  id?: string;
  value?: string;
  /** Mirrors the native event shape so callers can read `e.target.value`. */
  onChange?: (event: { target: { value: string } }) => void;
  children?: ReactNode;
  className?: string;
  disabled?: boolean;
  placeholder?: string;
  'aria-label'?: string;
  'aria-invalid'?: boolean;
  required?: boolean;
}

/** Drop-in replacement for <select> that takes the same <option> children. */
export function Select({ id, value = '', onChange, children, className, disabled, placeholder, 'aria-label': ariaLabel, 'aria-invalid': invalid }: SelectProps) {
  const options = useMemo(() => collectOptions(children), [children]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const trigger = useRef<HTMLButtonElement>(null);
  const listId = useId();
  const listRef = useRef<HTMLUListElement>(null);
  const selected = options.find((o) => o.value === value);
  const label = selected?.label ?? placeholder ?? options[0]?.label ?? 'Select…';
  const isPlaceholder = !selected || selected.value === '';

  useEffect(() => {
    if (!open) return;
    listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [open, active]);

  const openList = () => {
    const index = options.findIndex((o) => o.value === value);
    setActive(index >= 0 ? index : options.findIndex((o) => !o.disabled));
    setOpen(true);
  };
  const choose = (option?: Option) => {
    if (!option || option.disabled) return;
    setOpen(false);
    trigger.current?.focus();
    if (option.value !== value) onChange?.({ target: { value: option.value } });
  };
  const move = (from: number, step: number) => {
    let i = from;
    for (let n = 0; n < options.length; n += 1) {
      i = (i + step + options.length) % options.length;
      if (!options[i]!.disabled) return i;
    }
    return from;
  };

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;
    if (!open) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) {
        e.preventDefault();
        openList();
      }
      return;
    }
    if (e.key === 'Escape') {
      e.preventDefault(); // tells the surrounding drawer not to close
      setOpen(false);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((a) => move(a, 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((a) => move(a, -1));
    } else if (e.key === 'Home') {
      e.preventDefault();
      setActive(move(-1, 1));
    } else if (e.key === 'End') {
      e.preventDefault();
      setActive(move(options.length, -1));
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      choose(options[active]);
    } else if (e.key === 'Tab') {
      setOpen(false);
    } else if (e.key.length === 1) {
      const start = active + 1;
      const k = e.key.toLowerCase();
      for (let n = 0; n < options.length; n += 1) {
        const i = (start + n) % options.length;
        if (!options[i]!.disabled && options[i]!.label.toLowerCase().startsWith(k)) {
          setActive(i);
          break;
        }
      }
    }
  };

  return (
    <>
      <button
        ref={trigger}
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={ariaLabel}
        aria-invalid={invalid || undefined}
        aria-activedescendant={open ? `${listId}-${active}` : undefined}
        disabled={disabled}
        onClick={() => (open ? setOpen(false) : openList())}
        onKeyDown={onKeyDown}
        className={cx(triggerClass, className ?? 'w-full')}
      >
        <span className={cx('min-w-0 flex-1 truncate', isPlaceholder && 'text-charcoal-600')}>{label}</span>
        <ChevronDown aria-hidden size={16} className={cx('shrink-0 text-charcoal-600 transition-transform duration-150', open && 'rotate-180')} />
      </button>
      <Floating anchor={trigger} open={open} onClose={() => setOpen(false)}>
        <ul ref={listRef} id={listId} role="listbox" aria-label={ariaLabel} className="max-h-72 overflow-y-auto">
          {options.map((o, i) => {
            const isSelected = o.value === value;
            return (
              <li
                key={`${o.value}-${i}`}
                id={`${listId}-${i}`}
                data-index={i}
                role="option"
                aria-selected={isSelected}
                aria-disabled={o.disabled || undefined}
                onMouseEnter={() => !o.disabled && setActive(i)}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => choose(o)}
                className={cx(
                  'flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors duration-100',
                  o.disabled && 'cursor-not-allowed text-charcoal-400',
                  !o.disabled && i === active && 'bg-mineral-50',
                  isSelected ? 'font-medium text-brand-800' : !o.disabled && 'text-charcoal-800',
                )}
              >
                <span className="min-w-0 flex-1">{o.label}</span>
                {isSelected ? <Check aria-hidden size={15} className="shrink-0 text-brand-700" /> : null}
              </li>
            );
          })}
          {options.length === 0 ? <li className="px-3 py-2 text-sm text-text-muted">No options</li> : null}
        </ul>
      </Floating>
    </>
  );
}

/* ==================================================================== date picker */

const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
const sameDay = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const pad = (n: number) => String(n).padStart(2, '0');

function formatValue(date: Date, withTime: boolean) {
  const day = date.toLocaleDateString('en-ZA', { day: 'numeric', month: 'short', year: 'numeric' });
  return withTime ? `${day}, ${pad(date.getHours())}:${pad(date.getMinutes())}` : day;
}

export interface DatePickerProps {
  id?: string;
  value?: string;
  onChange: (iso: string | undefined) => void;
  mode?: 'date' | 'datetime';
  disabled?: boolean;
  placeholder?: string;
  clearable?: boolean;
  'aria-label'?: string;
  'aria-invalid'?: boolean;
}

/**
 * Calendar picker. Date-only values are stored at 12:00 local time so they never shift
 * a day across time zones; date-time values offer half-hour slots (existing times are kept).
 */
export function DatePicker({ id, value, onChange, mode = 'date', disabled, placeholder, clearable = true, 'aria-label': ariaLabel, 'aria-invalid': invalid }: DatePickerProps) {
  const withTime = mode === 'datetime';
  const current = value ? new Date(value) : undefined;
  const [open, setOpen] = useState(false);
  const [view, setView] = useState(() => {
    const base = current ?? new Date();
    return { y: base.getFullYear(), m: base.getMonth() };
  });
  const trigger = useRef<HTMLButtonElement>(null);
  const timesRef = useRef<HTMLDivElement>(null);
  const dialogId = useId();
  const [today] = useState(() => new Date());

  useEffect(() => {
    if (open && withTime) timesRef.current?.querySelector<HTMLElement>('[aria-pressed="true"]')?.scrollIntoView({ block: 'center' });
  }, [open, withTime]);

  const first = new Date(view.y, view.m, 1);
  const lead = (first.getDay() + 6) % 7;
  const daysInMonth = new Date(view.y, view.m + 1, 0).getDate();
  const cells: Array<Date | null> = [...Array.from({ length: lead }, () => null), ...Array.from({ length: daysInMonth }, (_, i) => new Date(view.y, view.m, i + 1))];
  while (cells.length % 7) cells.push(null);

  const emit = (day: Date, hours?: number, minutes?: number) => {
    const next = new Date(day);
    if (withTime) next.setHours(hours ?? current?.getHours() ?? 8, minutes ?? current?.getMinutes() ?? 0, 0, 0);
    else next.setHours(12, 0, 0, 0);
    onChange(next.toISOString());
  };

  const slots = Array.from({ length: 48 }, (_, i) => ({ h: Math.floor(i / 2), m: (i % 2) * 30 }));
  if (current && withTime && current.getMinutes() % 30 !== 0) {
    slots.push({ h: current.getHours(), m: current.getMinutes() });
    slots.sort((a, b) => a.h * 60 + a.m - (b.h * 60 + b.m));
  }

  const toggle = () => {
    if (!open) {
      const base = current ?? new Date();
      setView({ y: base.getFullYear(), m: base.getMonth() });
    }
    setOpen((o) => !o);
  };
  const shift = (delta: number) => setView((v) => {
    const d = new Date(v.y, v.m + delta, 1);
    return { y: d.getFullYear(), m: d.getMonth() };
  });

  return (
    <>
      <button
        ref={trigger}
        id={id}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={dialogId}
        aria-label={ariaLabel}
        data-invalid={invalid || undefined}
        disabled={disabled}
        onClick={toggle}
        onKeyDown={(e) => {
          if (e.key === 'Escape' && open) {
            e.preventDefault();
            setOpen(false);
          }
        }}
        className={cx(triggerClass, 'w-full')}
      >
        <CalendarDays aria-hidden size={16} className="shrink-0 text-charcoal-600" />
        <span className={cx('min-w-0 flex-1 truncate', !current && 'text-charcoal-500')}>{current ? formatValue(current, withTime) : (placeholder ?? (withTime ? 'Select date and time' : 'Select date'))}</span>
        <ChevronDown aria-hidden size={16} className={cx('shrink-0 text-charcoal-600 transition-transform duration-150', open && 'rotate-180')} />
      </button>
      <Floating anchor={trigger} open={open} onClose={() => setOpen(false)} matchWidth={false} className="p-3">
        <div
          id={dialogId}
          role="dialog"
          aria-label={withTime ? 'Choose date and time' : 'Choose date'}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              e.preventDefault();
              setOpen(false);
              trigger.current?.focus();
            }
          }}
          className="flex gap-3"
        >
          <div className="w-[16.5rem]">
            <div className="mb-2 flex items-center justify-between">
              <button type="button" onClick={() => shift(-1)} aria-label="Previous month" className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-charcoal-700 hover:bg-mineral-50">
                <ChevronLeft aria-hidden size={17} />
              </button>
              <p className="text-sm font-medium text-charcoal-900">{first.toLocaleDateString('en-ZA', { month: 'long', year: 'numeric' })}</p>
              <button type="button" onClick={() => shift(1)} aria-label="Next month" className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-charcoal-700 hover:bg-mineral-50">
                <ChevronRight aria-hidden size={17} />
              </button>
            </div>
            <div className="grid grid-cols-7 text-center text-[0.7rem] font-medium uppercase tracking-wide text-charcoal-500">
              {WEEKDAYS.map((d) => (
                <span key={d} className="py-1">
                  {d}
                </span>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-0.5" role="grid">
              {cells.map((day, i) =>
                day ? (
                  <button
                    key={i}
                    type="button"
                    aria-label={day.toLocaleDateString('en-ZA', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                    aria-pressed={current ? sameDay(day, current) : false}
                    onClick={() => {
                      emit(day);
                      if (!withTime) {
                        setOpen(false);
                        trigger.current?.focus();
                      }
                    }}
                    className={cx(
                      'h-9 rounded-lg text-sm tabular-nums transition-colors duration-100',
                      current && sameDay(day, current)
                        ? 'bg-brand-800 font-medium text-white'
                        : sameDay(day, today)
                          ? 'font-medium text-brand-800 ring-1 ring-inset ring-brand-300 hover:bg-brand-50'
                          : 'text-charcoal-800 hover:bg-mineral-50',
                    )}
                  >
                    {day.getDate()}
                  </button>
                ) : (
                  <span key={i} />
                ),
              )}
            </div>
            <div className="mt-2 flex items-center justify-between border-t border-border pt-2">
              <button
                type="button"
                onClick={() => {
                  setView({ y: today.getFullYear(), m: today.getMonth() });
                  emit(today);
                }}
                className="rounded-md px-2 py-1 text-xs font-medium text-brand-700 hover:bg-brand-50"
              >
                Today
              </button>
              <div className="flex gap-1">
                {clearable && current ? (
                  <button type="button" onClick={() => onChange(undefined)} className="rounded-md px-2 py-1 text-xs font-medium text-charcoal-600 hover:bg-mineral-50">
                    Clear
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    trigger.current?.focus();
                  }}
                  className="rounded-md bg-brand-800 px-2.5 py-1 text-xs font-medium text-white hover:bg-brand-900"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
          {withTime ? (
            <div className="flex w-24 flex-col border-l border-border pl-3">
              <p className="mb-2 flex items-center gap-1.5 text-xs font-medium text-charcoal-600">
                <Clock aria-hidden size={13} /> Time
              </p>
              <div ref={timesRef} className="h-[17.5rem] space-y-0.5 overflow-y-auto">
                {slots.map(({ h, m }) => {
                  const on = current ? current.getHours() === h && current.getMinutes() === m : false;
                  return (
                    <button
                      key={`${h}:${m}`}
                      type="button"
                      aria-pressed={on}
                      onClick={() => emit(current ?? today, h, m)}
                      className={cx('block w-full rounded-lg px-2 py-1.5 text-left text-sm tabular-nums transition-colors duration-100', on ? 'bg-brand-800 font-medium text-white' : 'text-charcoal-800 hover:bg-mineral-50')}
                    >
                      {pad(h)}:{pad(m)}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}
        </div>
      </Floating>
    </>
  );
}
