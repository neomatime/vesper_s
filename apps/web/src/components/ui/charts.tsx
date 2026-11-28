'use client';

import { useState, type ReactNode } from 'react';
import { cx } from './primitives';

/** Emerald scale from the design tokens, darkest first, for categorical series. */
export const chartColors = [
  'var(--color-brand-800)',
  'var(--color-brand-600)',
  'var(--color-brand-400)',
  'var(--color-brand-200)',
  'var(--color-mineral-300)',
  'var(--color-charcoal-400)',
  'var(--color-brand-950)',
];

export interface Segment {
  label: string;
  value: number;
  color?: string;
}

/** Ring chart with centre total and a value legend. */
export function Donut({
  segments,
  centerValue,
  centerLabel,
  size = 150,
  legendFormat = (v: number) => String(v),
  className,
}: {
  segments: Segment[];
  centerValue: ReactNode;
  centerLabel: string;
  size?: number;
  legendFormat?: (value: number, total: number) => string;
  className?: string;
}) {
  const total = segments.reduce((sum, s) => sum + s.value, 0);
  const stroke = size * 0.13;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;
  const description = segments.map((s) => `${s.label}: ${s.value}`).join(', ');
  return (
    <div className={cx('flex flex-wrap items-center gap-5', className)}>
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} role="img" aria-label={`${centerLabel}. ${description}`}>
          <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="var(--color-mineral-100)" strokeWidth={stroke} />
          {total > 0
            ? segments.map((segment, index) => {
                const length = (segment.value / total) * circumference;
                const gap = segments.filter((s) => s.value > 0).length > 1 ? 2 : 0;
                const dash = Math.max(0, length - gap);
                const el = (
                  <circle
                    key={segment.label}
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    fill="none"
                    stroke={segment.color ?? chartColors[index % chartColors.length]}
                    strokeWidth={stroke}
                    strokeDasharray={`${dash} ${circumference - dash}`}
                    strokeDashoffset={-offset}
                    transform={`rotate(-90 ${size / 2} ${size / 2})`}
                    className="transition-[stroke-dasharray] duration-300"
                  />
                );
                offset += length;
                return el;
              })
            : null}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-[1.9rem] font-light leading-none text-charcoal-900">{centerValue}</span>
          <span className="mt-1 max-w-[70%] text-xs leading-tight text-charcoal-600">{centerLabel}</span>
        </div>
      </div>
      <ul className="min-w-[9rem] flex-1 space-y-1.5 text-sm">
        {segments.map((segment, index) => (
          <li key={segment.label} className="flex items-center gap-2.5">
            <span aria-hidden className="h-2.5 w-2.5 shrink-0 rounded-[3px]" style={{ background: segment.color ?? chartColors[index % chartColors.length] }} />
            <span className="flex-1 truncate text-charcoal-700">{segment.label}</span>
            <span className="tabular-nums text-charcoal-900">{legendFormat(segment.value, total)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export interface BarDatum {
  label: string;
  values: number[];
}

/**
 * Vertical grouped bars with an optional line series on a secondary scale.
 * Hover (or focus) a group to read its exact values.
 */
export function BarChart({
  data,
  series,
  line,
  height = 220,
  format = (v: number) => String(Math.round(v)),
  lineFormat = (v: number) => String(Math.round(v)),
}: {
  data: BarDatum[];
  series: string[];
  line?: { label: string; values: number[] };
  height?: number;
  format?: (v: number) => string;
  lineFormat?: (v: number) => string;
}) {
  const [active, setActive] = useState<number | null>(null);
  const width = 640;
  const pad = { top: 14, right: line ? 40 : 10, bottom: 28, left: 44 };
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;
  const max = Math.max(1, ...data.flatMap((d) => d.values));
  const niceMax = niceCeil(max);
  const lineMax = line ? niceCeil(Math.max(1, ...line.values)) : 1;
  const group = innerW / Math.max(1, data.length);
  const barW = Math.min(26, (group * 0.62) / series.length);
  const ticks = [0, 0.25, 0.5, 0.75, 1];

  return (
    <div>
      <div className="relative">
        <svg viewBox={`0 0 ${width} ${height}`} className="h-auto w-full" role="img" aria-label={`Chart of ${series.join(', ')}${line ? ` and ${line.label}` : ''} by period`}>
          {ticks.map((t) => {
            const y = pad.top + innerH - t * innerH;
            return (
              <g key={t}>
                <line x1={pad.left} x2={width - pad.right} y1={y} y2={y} stroke="var(--color-mineral-100)" />
                <text x={pad.left - 8} y={y + 4} textAnchor="end" fontSize="11" fill="var(--color-charcoal-500)">
                  {format(niceMax * t)}
                </text>
                {line ? (
                  <text x={width - pad.right + 8} y={y + 4} fontSize="11" fill="var(--color-charcoal-500)">
                    {lineFormat(lineMax * t)}
                  </text>
                ) : null}
              </g>
            );
          })}
          {data.map((d, i) => {
            const gx = pad.left + i * group + (group - barW * series.length) / 2;
            return (
              <g key={d.label} onMouseEnter={() => setActive(i)} onMouseLeave={() => setActive(null)}>
                <rect x={pad.left + i * group} y={pad.top} width={group} height={innerH} fill={active === i ? 'var(--color-mineral-50)' : 'transparent'} />
                {d.values.map((v, s) => {
                  const h = (v / niceMax) * innerH;
                  return <rect key={s} x={gx + s * barW} y={pad.top + innerH - h} width={barW - 3} height={Math.max(0, h)} rx={3} fill={chartColors[s * 2 % chartColors.length]} />;
                })}
                <text x={pad.left + i * group + group / 2} y={height - 8} textAnchor="middle" fontSize="11" fill="var(--color-charcoal-600)">
                  {d.label}
                </text>
              </g>
            );
          })}
          {line ? (
            <>
              <polyline
                fill="none"
                stroke="var(--color-charcoal-800)"
                strokeWidth={2}
                strokeLinejoin="round"
                points={line.values.map((v, i) => `${pad.left + i * group + group / 2},${pad.top + innerH - (v / lineMax) * innerH}`).join(' ')}
              />
              {line.values.map((v, i) => (
                <circle key={i} cx={pad.left + i * group + group / 2} cy={pad.top + innerH - (v / lineMax) * innerH} r={3.5} fill="white" stroke="var(--color-charcoal-800)" strokeWidth={2} />
              ))}
            </>
          ) : null}
        </svg>
        {active !== null && data[active] ? (
          <div className="pointer-events-none absolute top-2 rounded-lg border border-border bg-surface px-3 py-2 text-xs shadow-floating" style={{ left: `${Math.min(78, ((pad.left + active * group + group) / width) * 100)}%` }}>
            <p className="font-medium text-charcoal-900">{data[active].label}</p>
            {series.map((s, i) => (
              <p key={s} className="text-charcoal-700">
                {s}: <span className="tabular-nums">{format(data[active]!.values[i] ?? 0)}</span>
              </p>
            ))}
            {line ? (
              <p className="text-charcoal-700">
                {line.label}: <span className="tabular-nums">{lineFormat(line.values[active] ?? 0)}</span>
              </p>
            ) : null}
          </div>
        ) : null}
      </div>
      <div className="mt-2 flex flex-wrap gap-4 text-xs text-charcoal-700">
        {series.map((s, i) => (
          <span key={s} className="inline-flex items-center gap-1.5">
            <span aria-hidden className="h-2.5 w-2.5 rounded-[3px]" style={{ background: chartColors[i * 2 % chartColors.length] }} />
            {s}
          </span>
        ))}
        {line ? (
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden className="h-0.5 w-4 bg-charcoal-800" />
            {line.label}
          </span>
        ) : null}
      </div>
    </div>
  );
}

function niceCeil(value: number) {
  const exp = Math.pow(10, Math.floor(Math.log10(value)));
  const n = value / exp;
  const nice = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10;
  return nice * exp;
}

/** Horizontal labelled bars (ranking / share). */
export function HBarList({
  items,
  format = (v: number) => String(v),
  max: maxOverride,
}: {
  items: Array<{ label: string; value: number; sublabel?: string; tone?: 'brand' | 'warning' | 'danger' }>;
  format?: (v: number) => string;
  max?: number;
}) {
  const max = maxOverride ?? Math.max(1, ...items.map((i) => i.value));
  if (items.length === 0) return <p className="py-6 text-center text-sm text-text-muted">No data for this period.</p>;
  return (
    <ul className="space-y-3">
      {items.map((item) => (
        <li key={item.label}>
          <div className="mb-1 flex items-baseline justify-between gap-3 text-sm">
            <span className="min-w-0 truncate text-charcoal-800">
              {item.label}
              {item.sublabel ? <span className="ml-1.5 text-xs text-text-muted">{item.sublabel}</span> : null}
            </span>
            <span className="tabular-nums text-charcoal-900">{format(item.value)}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-mineral-100">
            <div
              className={cx('h-full rounded-full transition-[width] duration-300', item.tone === 'danger' ? 'bg-red-500' : item.tone === 'warning' ? 'bg-amber-500' : 'bg-brand-700')}
              style={{ width: `${(item.value / max) * 100}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
