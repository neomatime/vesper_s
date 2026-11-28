'use client';

import { CalendarDays, ChevronLeft, ChevronRight, TriangleAlert, Users } from 'lucide-react';
import { useMemo, useState } from 'react';
import { IconButton, cx } from '@/components/ui/primitives';
import { inScope, isOpenWorkOrder } from '@/data/selectors';
import type { Database, WorkOrder } from '@/data/types';

type View = 'Day' | 'Week' | 'Month';
const DAY = 86_400_000;

function startOfWeek(date: Date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  const diff = (d.getDay() + 6) % 7; // Monday first
  d.setDate(d.getDate() - diff);
  return d;
}

function range(view: View, anchor: Date) {
  if (view === 'Day') {
    const start = new Date(anchor);
    start.setHours(6, 0, 0, 0);
    const end = new Date(anchor);
    end.setHours(20, 0, 0, 0);
    return { start, end };
  }
  if (view === 'Week') {
    const start = startOfWeek(anchor);
    return { start, end: new Date(start.getTime() + 7 * DAY) };
  }
  const start = new Date(anchor.getFullYear(), anchor.getMonth(), 1);
  return { start, end: new Date(anchor.getFullYear(), anchor.getMonth() + 1, 1) };
}

function columns(view: View, start: Date, end: Date) {
  const cols: Array<{ label: string; at: Date }> = [];
  if (view === 'Day') {
    for (let h = 6; h < 20; h += 2) {
      const at = new Date(start);
      at.setHours(h);
      cols.push({ label: `${String(h).padStart(2, '0')}:00`, at });
    }
    return cols;
  }
  for (let t = start.getTime(); t < end.getTime(); t += DAY) {
    const at = new Date(t);
    cols.push({
      label: view === 'Week' ? at.toLocaleDateString('en-ZA', { weekday: 'short', day: 'numeric' }) : String(at.getDate()),
      at,
    });
  }
  return cols;
}

const fmtRange = (view: View, start: Date, end: Date) => {
  if (view === 'Day') return start.toLocaleDateString('en-ZA', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  if (view === 'Month') return start.toLocaleDateString('en-ZA', { month: 'long', year: 'numeric' });
  const last = new Date(end.getTime() - DAY);
  return `${start.toLocaleDateString('en-ZA', { weekday: 'short', day: 'numeric', month: 'short' })} – ${last.toLocaleDateString('en-ZA', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}`;
};

/**
 * Team × time schedule. Reads the same work-order records as the dispatch queue, so any
 * scheduling change shows up here immediately. Overlapping bookings are flagged.
 */
export function TeamSchedule({ db, now, onOpen, initialView = 'Week' }: { db: Database; now: Date; onOpen: (wo: WorkOrder) => void; initialView?: View }) {
  const [view, setView] = useState<View>(initialView);
  const [offset, setOffset] = useState(0);

  const anchor = useMemo(() => {
    const a = new Date(now);
    if (view === 'Day') a.setDate(a.getDate() + offset);
    if (view === 'Week') a.setDate(a.getDate() + offset * 7);
    if (view === 'Month') a.setMonth(a.getMonth() + offset, 1);
    return a;
  }, [now, offset, view]);

  const { start, end } = range(view, anchor);
  const cols = columns(view, start, end);
  const span = end.getTime() - start.getTime();
  const nowPct = ((now.getTime() - start.getTime()) / span) * 100;

  const rows = db.teams.map((team) => {
    const bookings = db.workOrders
      .filter((w) => w.teamId === team.id && w.scheduledStart && w.scheduledEnd && w.status !== 'Cancelled' && inScope(db, w.siteId))
      .filter((w) => new Date(w.scheduledStart!).getTime() < end.getTime() && new Date(w.scheduledEnd!).getTime() > start.getTime())
      .sort((a, b) => a.scheduledStart!.localeCompare(b.scheduledStart!));
    // Assign lanes so overlapping bookings stack instead of hiding each other.
    const laneEnds: number[] = [];
    const placed = bookings.map((wo) => {
      const s = new Date(wo.scheduledStart!).getTime();
      const e = new Date(wo.scheduledEnd!).getTime();
      let lane = laneEnds.findIndex((le) => le <= s);
      if (lane === -1) lane = laneEnds.push(e) - 1;
      else laneEnds[lane] = e;
      const conflict = bookings.some(
        (o) => o.id !== wo.id && isOpenWorkOrder(o) && isOpenWorkOrder(wo) && new Date(o.scheduledStart!).getTime() < e && s < new Date(o.scheduledEnd!).getTime(),
      );
      return { wo, lane, conflict, left: Math.max(0, ((s - start.getTime()) / span) * 100), right: Math.min(100, ((e - start.getTime()) / span) * 100) };
    });
    return { team, placed, lanes: Math.max(1, laneEnds.length) };
  });

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 rounded-lg border border-border bg-surface px-1 py-0.5">
          <IconButton icon={ChevronLeft} label={`Previous ${view.toLowerCase()}`} size="sm" onClick={() => setOffset((o) => o - 1)} />
          <button type="button" onClick={() => setOffset(0)} className="inline-flex items-center gap-2 px-2 text-sm text-charcoal-800 hover:text-brand-800" title="Back to today">
            <CalendarDays aria-hidden size={15} />
            {fmtRange(view, start, end)}
          </button>
          <IconButton icon={ChevronRight} label={`Next ${view.toLowerCase()}`} size="sm" onClick={() => setOffset((o) => o + 1)} />
        </div>
        <div role="tablist" aria-label="Schedule view" className="flex rounded-lg border border-border bg-surface p-0.5">
          {(['Day', 'Week', 'Month'] as View[]).map((v) => (
            <button
              key={v}
              type="button"
              role="tab"
              aria-selected={view === v}
              onClick={() => {
                setView(v);
                setOffset(0);
              }}
              className={cx('rounded-md px-3.5 py-1 text-sm transition-colors duration-150', view === v ? 'bg-brand-50 font-medium text-brand-800' : 'text-charcoal-600 hover:text-charcoal-900')}
            >
              {v}
            </button>
          ))}
        </div>
      </div>

      <div className="vs-scroll mt-3 overflow-x-auto">
        <div className={cx(view === 'Month' ? 'min-w-[60rem]' : 'min-w-[44rem]')}>
          <div className="grid grid-cols-[9rem_5rem_1fr] border-b border-border pb-2 text-xs text-charcoal-600">
            <span>Team</span>
            <span>Bookings</span>
            <div className="grid" style={{ gridTemplateColumns: `repeat(${cols.length}, minmax(0, 1fr))` }}>
              {cols.map((c) => (
                <span key={c.at.toISOString()} className="truncate text-center">
                  {c.label}
                </span>
              ))}
            </div>
          </div>
          {rows.map(({ team, placed, lanes }) => (
            <div key={team.id} className="grid grid-cols-[9rem_5rem_1fr] items-center border-b border-border/70">
              <span className="flex items-center gap-2 py-2 text-sm font-medium text-charcoal-900">
                <Users aria-hidden size={15} className="text-charcoal-600" />
                {team.name}
              </span>
              <span className="text-sm text-charcoal-700">{placed.length}</span>
              <div className="relative py-1.5" style={{ height: `${lanes * 30 + 12}px` }}>
                <div className="absolute inset-0 grid" style={{ gridTemplateColumns: `repeat(${cols.length}, minmax(0, 1fr))` }} aria-hidden>
                  {cols.map((c) => (
                    <span key={c.at.toISOString()} className="border-l border-border/60" />
                  ))}
                </div>
                {nowPct >= 0 && nowPct <= 100 ? <span aria-hidden className="absolute bottom-0 top-0 w-px bg-red-400/70" style={{ left: `${nowPct}%` }} /> : null}
                {placed.length === 0 ? <span className="absolute left-2 top-1/2 -translate-y-1/2 text-xs text-charcoal-400">{team.status === 'Off Duty' ? 'Off duty' : 'Available'}</span> : null}
                {placed.map(({ wo, lane, left, right, conflict }) => (
                  <button
                    key={wo.id}
                    type="button"
                    onClick={() => onOpen(wo)}
                    title={`${wo.ref} – ${wo.title}${conflict ? ' (overlaps another booking)' : ''}`}
                    className={cx(
                      'absolute flex h-6.5 items-center gap-1 overflow-hidden whitespace-nowrap rounded-md px-2 text-left text-xs font-medium transition-[filter] duration-150 hover:brightness-95',
                      isOpenWorkOrder(wo) ? 'bg-brand-200/80 text-brand-950' : 'bg-mineral-100 text-charcoal-600',
                      conflict && 'ring-2 ring-red-400',
                    )}
                    style={{ left: `${left}%`, width: `max(${right - left}%, 1.5rem)`, top: `${lane * 30 + 6}px` }}
                  >
                    {conflict ? <TriangleAlert aria-hidden size={12} className="shrink-0 text-red-700" /> : null}
                    {wo.ref} – {wo.title}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
