'use client';

import { Plus, Trash2 } from 'lucide-react';
import { IconButton, Input, Select, Button } from '@/components/ui/primitives';
import { uid } from '@/data/store';
import { formatMoney } from '@/data/format';
import { lineTotals } from '@/data/selectors';
import type { LineItem } from '@/data/types';

const kinds: LineItem['kind'][] = ['Labour', 'Parts', 'Travel', 'Subcontract', 'Other'];

/** Editable line items with live subtotal / VAT / total. Totals are always derived. */
export function LineItemsEditor({ lines, onChange, vatRate, readOnly }: { lines: LineItem[]; onChange?: (lines: LineItem[]) => void; vatRate: number; readOnly?: boolean }) {
  const totals = lineTotals(lines, vatRate);
  const update = (id: string, patch: Partial<LineItem>) => onChange?.(lines.map((l) => (l.id === id ? { ...l, ...patch } : l)));
  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <p className="text-[0.8rem] font-medium text-charcoal-700">Line items</p>
        {!readOnly ? (
          <Button size="sm" icon={Plus} onClick={() => onChange?.([...lines, { id: uid('ln'), kind: 'Labour', description: '', quantity: 1, unitPrice: 0 }])}>
            Add line
          </Button>
        ) : null}
      </div>
      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full min-w-[36rem] text-sm">
          <thead className="bg-mineral-50 text-left text-xs text-charcoal-600">
            <tr>
              <th className="px-3 py-2 font-normal">Type</th>
              <th className="px-3 py-2 font-normal">Description</th>
              <th className="w-20 px-3 py-2 font-normal">Qty</th>
              <th className="w-28 px-3 py-2 font-normal">Unit price</th>
              <th className="w-28 px-3 py-2 text-right font-normal">Amount</th>
              {!readOnly ? <th className="w-10" /> : null}
            </tr>
          </thead>
          <tbody>
            {lines.map((line) => (
              <tr key={line.id} className="border-t border-border">
                <td className="px-2 py-1.5">
                  {readOnly ? (
                    line.kind
                  ) : (
                    <Select aria-label="Line type" value={line.kind} onChange={(e) => update(line.id, { kind: e.target.value as LineItem['kind'] })} className="h-8 w-28">
                      {kinds.map((k) => (
                        <option key={k} value={k}>
                          {k}
                        </option>
                      ))}
                    </Select>
                  )}
                </td>
                <td className="px-2 py-1.5">
                  {readOnly ? line.description : <Input aria-label="Description" className="h-8" value={line.description} onChange={(e) => update(line.id, { description: e.target.value })} />}
                </td>
                <td className="px-2 py-1.5">
                  {readOnly ? line.quantity : <Input aria-label="Quantity" type="number" min={0} step="any" className="h-8" value={String(line.quantity)} onChange={(e) => update(line.id, { quantity: Number(e.target.value) })} />}
                </td>
                <td className="px-2 py-1.5">
                  {readOnly ? formatMoney(line.unitPrice) : <Input aria-label="Unit price" type="number" min={0} step="any" className="h-8" value={String(line.unitPrice)} onChange={(e) => update(line.id, { unitPrice: Number(e.target.value) })} />}
                </td>
                <td className="px-3 py-1.5 text-right tabular-nums">{formatMoney(line.quantity * line.unitPrice)}</td>
                {!readOnly ? (
                  <td className="pr-1">
                    <IconButton icon={Trash2} label="Remove line" size="sm" onClick={() => onChange?.(lines.filter((l) => l.id !== line.id))} />
                  </td>
                ) : null}
              </tr>
            ))}
            {lines.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-3 py-6 text-center text-sm text-text-muted">
                  No line items yet.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
      <dl className="ml-auto mt-3 w-full max-w-xs space-y-1 text-sm">
        <div className="flex justify-between">
          <dt className="text-charcoal-600">Subtotal</dt>
          <dd className="tabular-nums">{formatMoney(totals.subtotal)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-charcoal-600">VAT ({vatRate}%)</dt>
          <dd className="tabular-nums">{formatMoney(totals.vat)}</dd>
        </div>
        <div className="flex justify-between border-t border-border pt-1 font-medium">
          <dt>Total</dt>
          <dd className="tabular-nums">{formatMoney(totals.total)}</dd>
        </div>
      </dl>
    </div>
  );
}
