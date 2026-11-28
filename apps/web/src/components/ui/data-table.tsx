'use client';

import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, ChevronsUpDown, Download, Inbox, Search } from 'lucide-react';
import { useMemo, useState, type ReactNode } from 'react';
import { logExport } from '@/data/actions';
import { Button, IconButton, Input, Select, cx } from './primitives';

export interface Column<T> {
  key: string;
  header: string;
  cell: (row: T) => ReactNode;
  /** Enables sorting on this column. */
  sortValue?: (row: T) => string | number;
  /** Value written to CSV exports (defaults to sortValue). */
  csv?: (row: T) => string | number;
  className?: string;
  headerClassName?: string;
}

export interface TableTab<T> {
  id: string;
  label: string;
  filter: (row: T) => boolean;
}

export interface TableFilter<T> {
  id: string;
  label: string;
  options: Array<{ value: string; label: string }>;
  predicate: (row: T, value: string) => boolean;
}

export function downloadCsv(filename: string, header: string[], rows: Array<Array<string | number>>) {
  const escape = (value: string | number) => {
    const text = String(value ?? '');
    return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  };
  const csv = [header, ...rows].map((r) => r.map(escape).join(',')).join('\n');
  const blob = new Blob([`﻿${csv}`], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename.endsWith('.csv') ? filename : `${filename}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export function DataTable<T extends { id: string }>({
  rows,
  columns,
  searchText,
  searchPlaceholder = 'Search…',
  tabs,
  filters,
  onRowClick,
  rowAccent,
  pageSize = 8,
  exportName,
  toolbar,
  emptyTitle = 'Nothing here yet',
  emptyMessage,
  emptyAction,
  initialSort,
  compact,
}: {
  rows: T[];
  columns: Column<T>[];
  searchText?: (row: T) => string;
  searchPlaceholder?: string;
  tabs?: TableTab<T>[];
  filters?: TableFilter<T>[];
  onRowClick?: (row: T) => void;
  rowAccent?: (row: T) => string | undefined;
  pageSize?: number;
  exportName?: string;
  toolbar?: ReactNode;
  emptyTitle?: string;
  emptyMessage?: ReactNode;
  emptyAction?: ReactNode;
  initialSort?: { key: string; dir: 'asc' | 'desc' };
  compact?: boolean;
}) {
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState(tabs?.[0]?.id ?? '');
  const [filterValues, setFilterValues] = useState<Record<string, string>>({});
  const [sort, setSort] = useState(initialSort);
  const [page, setPage] = useState(0);

  const base = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((row) => {
      if (q && searchText && !searchText(row).toLowerCase().includes(q)) return false;
      for (const filter of filters ?? []) {
        const value = filterValues[filter.id];
        if (value && !filter.predicate(row, value)) return false;
      }
      return true;
    });
  }, [rows, query, searchText, filters, filterValues]);

  const activeTab = tabs?.find((t) => t.id === tab);
  const visible = useMemo(() => {
    const list = activeTab ? base.filter(activeTab.filter) : [...base];
    const column = columns.find((c) => c.key === sort?.key);
    if (column?.sortValue && sort) {
      const get = column.sortValue;
      list.sort((a, b) => {
        const av = get(a);
        const bv = get(b);
        const cmp = typeof av === 'number' && typeof bv === 'number' ? av - bv : String(av).localeCompare(String(bv), 'en', { numeric: true });
        return sort.dir === 'asc' ? cmp : -cmp;
      });
    }
    return list;
  }, [base, activeTab, columns, sort]);

  const pages = Math.max(1, Math.ceil(visible.length / pageSize));
  const current = Math.min(page, pages - 1);
  const pageRows = visible.slice(current * pageSize, current * pageSize + pageSize);

  const exportCsv = () => {
    const exportable = columns.filter((c) => c.csv || c.sortValue);
    downloadCsv(
      `${exportName}-${new Date().toISOString().slice(0, 10)}`,
      exportable.map((c) => c.header),
      visible.map((row) => exportable.map((c) => (c.csv ?? c.sortValue)!(row))),
    );
    logExport(exportName ?? 'Table', visible.length);
  };

  const toggleSort = (key: string) => {
    setSort((prev) => (prev?.key === key ? { key, dir: prev.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: 'asc' }));
  };

  return (
    <div className="flex min-w-0 flex-col">
      {searchText || filters?.length || exportName || toolbar ? (
        <div className="flex flex-wrap items-center gap-2.5">
          {searchText ? (
            <div className="relative min-w-[14rem] flex-1">
              <Search aria-hidden size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-charcoal-400" />
              <Input
                type="search"
                aria-label={searchPlaceholder}
                placeholder={searchPlaceholder}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(0);
                }}
                className="pl-9"
              />
            </div>
          ) : null}
          {filters?.map((filter) => (
            <Select
              key={filter.id}
              aria-label={filter.label}
              value={filterValues[filter.id] ?? ''}
              onChange={(e) => {
                setFilterValues((v) => ({ ...v, [filter.id]: e.target.value }));
                setPage(0);
              }}
              className="w-auto min-w-[9.5rem]"
            >
              <option value="">{filter.label}</option>
              {filter.options.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </Select>
          ))}
          {toolbar}
          {exportName ? (
            <Button size="md" icon={Download} onClick={exportCsv} disabled={visible.length === 0}>
              Export
            </Button>
          ) : null}
        </div>
      ) : null}

      {tabs?.length ? (
        <div role="tablist" aria-label="Filter" className="vs-scroll -mx-1 mt-3 flex gap-1 overflow-x-auto px-1 pb-1">
          {tabs.map((t) => {
            const count = base.filter(t.filter).length;
            const selected = t.id === tab;
            return (
              <button
                key={t.id}
                role="tab"
                type="button"
                aria-selected={selected}
                onClick={() => {
                  setTab(t.id);
                  setPage(0);
                }}
                className={cx(
                  'whitespace-nowrap rounded-lg px-3 py-1.5 text-[0.82rem] transition-colors duration-150',
                  selected ? 'bg-brand-50 font-medium text-brand-800' : 'text-charcoal-600 hover:bg-mineral-50 hover:text-charcoal-900',
                )}
              >
                {t.label}
                <span className={cx('ml-1.5 text-xs', selected ? 'text-brand-700' : 'text-charcoal-400')}>{count}</span>
              </button>
            );
          })}
        </div>
      ) : null}

      <div className="vs-scroll mt-3 overflow-x-auto">
        <table className="w-full min-w-[40rem] border-separate border-spacing-0 text-left text-sm">
          <thead>
            <tr>
              {columns.map((column) => (
                <th
                  key={column.key}
                  scope="col"
                  aria-sort={sort?.key === column.key ? (sort.dir === 'asc' ? 'ascending' : 'descending') : undefined}
                  className={cx('whitespace-nowrap border-b border-border px-3 py-2.5 text-xs font-normal text-charcoal-600 first:pl-4', column.headerClassName)}
                >
                  {column.sortValue ? (
                    <button type="button" onClick={() => toggleSort(column.key)} className="inline-flex items-center gap-1 hover:text-charcoal-900">
                      {column.header}
                      {sort?.key === column.key ? (
                        sort.dir === 'asc' ? <ArrowUp aria-hidden size={12} /> : <ArrowDown aria-hidden size={12} />
                      ) : (
                        <ChevronsUpDown aria-hidden size={12} className="opacity-40" />
                      )}
                    </button>
                  ) : (
                    column.header
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pageRows.map((row) => {
              const accent = rowAccent?.(row);
              return (
                <tr
                  key={row.id}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  className={cx('group transition-colors duration-150', onRowClick && 'cursor-pointer hover:bg-mineral-50/80')}
                >
                  {columns.map((column, index) => (
                    <td
                      key={column.key}
                      className={cx(
                        'border-b border-border/70 px-3 align-middle text-charcoal-800 first:pl-4',
                        compact ? 'py-2' : 'py-3',
                        index === 0 && accent && 'relative',
                        column.className,
                      )}
                    >
                      {index === 0 && accent ? <span aria-hidden className={cx('absolute bottom-2 left-0 top-2 w-[3px] rounded-full', accent)} /> : null}
                      {column.cell(row)}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
        {pageRows.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 px-6 py-12 text-center">
            <Inbox aria-hidden size={28} strokeWidth={1.4} className="text-charcoal-300" />
            <p className="text-sm font-medium text-charcoal-800">{rows.length === 0 ? emptyTitle : 'No matching records'}</p>
            <p className="max-w-sm text-sm text-text-muted">
              {rows.length === 0 ? emptyMessage : 'Try a different search, tab or filter.'}
            </p>
            {rows.length === 0 ? emptyAction : null}
          </div>
        ) : null}
      </div>

      {visible.length > pageSize ? (
        <div className="mt-3 flex items-center justify-between gap-3 text-xs text-charcoal-600">
          <span>
            {current * pageSize + 1}–{Math.min(visible.length, (current + 1) * pageSize)} of {visible.length}
          </span>
          <div className="flex items-center gap-1">
            <IconButton icon={ChevronLeft} label="Previous page" size="sm" disabled={current === 0} onClick={() => setPage(current - 1)} />
            <span className="px-1.5">
              Page {current + 1} of {pages}
            </span>
            <IconButton icon={ChevronRight} label="Next page" size="sm" disabled={current >= pages - 1} onClick={() => setPage(current + 1)} />
          </div>
        </div>
      ) : null}
    </div>
  );
}

/** Small "View →" style action used in table rows. Stops the row click. */
export function RowAction({ label, onClick, variant = 'outline' }: { label: string; onClick: () => void; variant?: 'outline' | 'primary' }) {
  return (
    <Button
      size="xs"
      variant={variant}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      iconRight={ChevronRight}
    >
      {label}
    </Button>
  );
}
