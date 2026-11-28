'use client';

import { Archive, ArchiveRestore, ArrowLeftRight, Boxes, CircleDollarSign, Lock, PackageMinus, PackagePlus, PackageX, Pencil, Plus, TriangleAlert, Undo2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { HBarList } from '@/components/ui/charts';
import { DataTable, RowAction, type Column } from '@/components/ui/data-table';
import { FormDrawer, type FieldDef } from '@/components/ui/form-builder';
import { PageHeader, StatGrid, Tabs } from '@/components/ui/layout';
import { Drawer, InlineNotice, Modal, useFeedback, useRun } from '@/components/ui/overlay';
import { Button, DetailList, Field, Input, KpiCard, Panel, SectionTitle, Select, StatusBadge, cx } from '@/components/ui/primitives';
import { recordMovement, reverseMovement, saveItem, setItemArchived, type ItemInput, type MovementInput } from '@/data/actions';
import { formatDateTime, formatMoney, formatMoneyShort } from '@/data/format';
import { byId, can, stockOnHand, stockStatus, userName, withinDays } from '@/data/selectors';
import type { Database, InventoryItem, StockMovement } from '@/data/types';
import { useNow } from '@/hooks/use-now';
import { useDb, usePanelParams } from '@/hooks/use-workspace';
import { ActivityFeed, RecordLink } from '../shared';

const movementTypes: MovementInput['type'][] = ['Receipt', 'Return', 'Transfer', 'Adjustment'];

function ItemForm({ record, onClose }: { record?: InventoryItem; onClose: () => void }) {
  const run = useRun();
  const initial: ItemInput = record
    ? { sku: record.sku, name: record.name, category: record.category, unit: record.unit, unitCost: record.unitCost, reorderLevel: record.reorderLevel, supplier: record.supplier, binLocation: record.binLocation }
    : { sku: '', name: '', category: '', unit: 'each', unitCost: 0, reorderLevel: 0, supplier: '', binLocation: '' };
  const fields: FieldDef<ItemInput>[] = [
    { name: 'name', label: 'Item name', required: true, wide: true },
    { name: 'sku', label: 'SKU', required: true },
    { name: 'category', label: 'Category', required: true },
    { name: 'unit', label: 'Unit of measure', required: true, placeholder: 'each, kit, pack…' },
    { name: 'unitCost', label: 'Unit cost (R)', type: 'number', min: 0, required: true },
    { name: 'reorderLevel', label: 'Reorder level', type: 'number', min: 0, required: true },
    { name: 'binLocation', label: 'Bin location' },
    { name: 'supplier', label: 'Preferred supplier', wide: true },
  ];
  return (
    <FormDrawer
      open
      onClose={onClose}
      eyebrow="Inventory item"
      title={record ? `Edit ${record.sku}` : 'Add stock item'}
      initial={initial}
      fields={fields}
      submitLabel={record ? 'Save changes' : 'Add item'}
      onSubmit={(v) => Boolean(run(() => saveItem(v, record?.id), record ? 'Item updated' : (i) => `${i.sku} added — record a receipt to bring stock on hand`))}
    />
  );
}

function MovementModal({ db, item, onClose }: { db: Database; item: InventoryItem; onClose: () => void }) {
  const run = useRun();
  const locations = ['Main store', ...db.workshops.map((w) => w.name)];
  const canAdjust = can(db, 'inventory.adjust');
  const [type, setType] = useState<MovementInput['type']>('Receipt');
  const [quantity, setQuantity] = useState('1');
  const [direction, setDirection] = useState<'in' | 'out'>('out');
  const [fromLocation, setFrom] = useState(locations[1] ?? locations[0]!);
  const [toLocation, setTo] = useState(locations[0]!);
  const [reason, setReason] = useState('');
  const save = () => {
    const ok = run(() => recordMovement({ itemId: item.id, type, quantity: Number(quantity), direction, fromLocation: type === 'Transfer' ? fromLocation : undefined, toLocation: type === 'Transfer' ? toLocation : type === 'Receipt' ? locations[0] : undefined, reason }), `${type} recorded`);
    if (ok !== undefined) onClose();
  };
  return (
    <Modal
      open
      onClose={onClose}
      title={`Record stock movement · ${item.sku}`}
      description={`${item.name} · ${stockOnHand(db, item.id)} ${item.unit} on hand. Movements are permanent ledger entries.`}
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button variant="primary" onClick={save}>
            Record {type.toLowerCase()}
          </Button>
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Movement type" htmlFor="mv-type" required>
          <Select id="mv-type" value={type} onChange={(e) => setType(e.target.value as MovementInput['type'])}>
            {movementTypes.map((t) => (
              <option key={t} value={t} disabled={t === 'Adjustment' && !canAdjust}>
                {t}
                {t === 'Adjustment' && !canAdjust ? ' (owner/admin/ops only)' : ''}
              </option>
            ))}
          </Select>
        </Field>
        <Field label={`Quantity (${item.unit})`} htmlFor="mv-qty" required>
          <Input id="mv-qty" type="number" min={1} step={1} value={quantity} onChange={(e) => setQuantity(e.target.value)} />
        </Field>
        {type === 'Adjustment' ? (
          <Field label="Direction" htmlFor="mv-dir" required className="sm:col-span-2">
            <Select id="mv-dir" value={direction} onChange={(e) => setDirection(e.target.value as 'in' | 'out')}>
              <option value="out">Decrease stock (count shortfall, damage, write-off)</option>
              <option value="in">Increase stock (count surplus)</option>
            </Select>
          </Field>
        ) : null}
        {type === 'Transfer' ? (
          <>
            <Field label="From" htmlFor="mv-from" required>
              <Select id="mv-from" value={fromLocation} onChange={(e) => setFrom(e.target.value)}>
                {locations.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="To" htmlFor="mv-to" required>
              <Select id="mv-to" value={toLocation} onChange={(e) => setTo(e.target.value)}>
                {locations.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </Select>
            </Field>
          </>
        ) : null}
        <Field label={type === 'Receipt' ? 'Delivery note / GRN reference' : 'Reason'} htmlFor="mv-reason" required className="sm:col-span-2">
          <Input id="mv-reason" value={reason} onChange={(e) => setReason(e.target.value)} placeholder={type === 'Receipt' ? 'e.g. GRN-4520' : 'Why is this movement needed?'} />
        </Field>
      </div>
      <p className="mt-4 text-xs text-text-muted">Issues to jobs are recorded from the work order’s Parts tab so they stay linked to the work.</p>
    </Modal>
  );
}

function ItemDrawer({ db, item, onClose, onEdit }: { db: Database; item: InventoryItem; onClose: () => void; onEdit: () => void }) {
  const run = useRun();
  const { confirm } = useFeedback();
  const [moving, setMoving] = useState(false);
  const manage = can(db, 'resources.manage');
  const { onHand, status } = stockStatus(db, item.id);
  const history = db.movements.filter((m) => m.itemId === item.id);
  return (
    <>
      <Drawer
        open
        width="lg"
        onClose={onClose}
        eyebrow={`Stock item · ${item.category}`}
        title={`${item.sku} · ${item.name}`}
        subtitle={
          <span className="flex items-center gap-2">
            <StatusBadge status={item.archived ? 'Archived' : status} />
            <span>
              {onHand} {item.unit} on hand
            </span>
          </span>
        }
        footer={
          manage ? (
            <>
              <Button
                icon={item.archived ? ArchiveRestore : Archive}
                className="mr-auto"
                onClick={async () => {
                  if (item.archived || (await confirm({ title: `Archive ${item.sku}?`, message: 'Archived items are hidden from issue lists. Their ledger history is kept. Stock must be zero first.', confirmLabel: 'Archive' }))) {
                    run(() => setItemArchived(item.id, !item.archived), item.archived ? 'Item restored' : 'Item archived');
                  }
                }}
              >
                {item.archived ? 'Restore' : 'Archive'}
              </Button>
              <Button icon={Pencil} onClick={onEdit}>
                Edit
              </Button>
              {!item.archived ? (
                <Button variant="primary" icon={ArrowLeftRight} onClick={() => setMoving(true)}>
                  Record movement
                </Button>
              ) : null}
            </>
          ) : null
        }
      >
        <DetailList
          items={[
            ['On hand', `${onHand} ${item.unit}`],
            ['Reorder level', `${item.reorderLevel} ${item.unit}`],
            ['Unit cost', formatMoney(item.unitCost)],
            ['Stock value', formatMoney(onHand * item.unitCost)],
            ['Bin location', item.binLocation],
            ['Supplier', item.supplier],
          ]}
        />
        <SectionTitle>Ledger ({history.length})</SectionTitle>
        <LedgerList movements={history} />
        <SectionTitle>Activity</SectionTitle>
        <ActivityFeed db={db} entityId={item.id} />
      </Drawer>
      {moving ? <MovementModal db={db} item={item} onClose={() => setMoving(false)} /> : null}
    </>
  );
}

function LedgerList({ movements }: { movements: StockMovement[] }) {
  return (
    <ul className="divide-y divide-border rounded-xl border border-border">
      {movements.map((m) => (
        <li key={m.id} className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-sm">
          <span className="min-w-0">
            <span className="font-medium">{m.ref}</span> · {m.type}
            <span className="block truncate text-xs text-text-muted">
              {formatDateTime(m.at)} · {m.reason}
              {m.reversedById ? ' · reversed' : ''}
            </span>
          </span>
          <span className={cx('shrink-0 tabular-nums', m.quantityChange > 0 ? 'text-brand-800' : m.quantityChange < 0 ? 'text-red-700' : 'text-charcoal-600')}>
            {m.quantityChange > 0 ? '+' : ''}
            {m.type === 'Transfer' ? `${m.quantity} moved` : m.quantityChange}
          </span>
        </li>
      ))}
      {movements.length === 0 ? <li className="px-3.5 py-4 text-sm text-text-muted">No movements yet.</li> : null}
    </ul>
  );
}

export function InventoryPage() {
  const db = useDb();
  const now = useNow();
  const panel = usePanelParams();
  const run = useRun();
  const { prompt } = useFeedback();
  const [view, setView] = useState<'stock' | 'ledger'>(panel.tab === 'ledger' ? 'ledger' : 'stock');
  const items = db.inventory;
  const selected = byId(db.inventory, panel.openId ?? undefined);
  const editing = panel.tab === 'edit' && selected;
  const active = items.filter((i) => !i.archived);
  const onHand = useMemo(() => new Map(items.map((i) => [i.id, stockOnHand(db, i.id)])), [db, items]);
  const statusOf = (i: InventoryItem) => stockStatus(db, i.id).status;
  const value = active.reduce((s, i) => s + (onHand.get(i.id) ?? 0) * i.unitCost, 0);
  const issued30 = db.movements.filter((m) => m.type === 'Issue' && withinDays(m.at, 30, now));
  const issuedValue = issued30.reduce((s, m) => s + m.quantity * (byId(db.inventory, m.itemId)?.unitCost ?? 0), 0);
  const canAdjust = can(db, 'inventory.adjust');
  const byCategory = Object.entries(active.reduce<Record<string, number>>((acc, i) => ({ ...acc, [i.category]: (acc[i.category] ?? 0) + (onHand.get(i.id) ?? 0) * i.unitCost }), {}))
    .map(([label, v]) => ({ label, value: v }))
    .sort((a, b) => b.value - a.value);

  const itemColumns: Column<InventoryItem>[] = [
    { key: 'sku', header: 'SKU', sortValue: (i) => i.sku, cell: (i) => <span className="font-medium text-charcoal-900">{i.sku}</span> },
    { key: 'name', header: 'Item', sortValue: (i) => i.name, cell: (i) => <div><p>{i.name}</p><p className="text-xs text-text-muted">{i.category}</p></div> },
    { key: 'bin', header: 'Bin', sortValue: (i) => i.binLocation, cell: (i) => i.binLocation },
    { key: 'onhand', header: 'On Hand', sortValue: (i) => onHand.get(i.id) ?? 0, cell: (i) => <span className="tabular-nums">{onHand.get(i.id)} {i.unit}</span> },
    { key: 'reorder', header: 'Reorder Level', sortValue: (i) => i.reorderLevel, cell: (i) => i.reorderLevel },
    { key: 'cost', header: 'Unit Cost', sortValue: (i) => i.unitCost, cell: (i) => <span className="tabular-nums">{formatMoney(i.unitCost)}</span> },
    { key: 'value', header: 'Value', sortValue: (i) => (onHand.get(i.id) ?? 0) * i.unitCost, cell: (i) => <span className="tabular-nums">{formatMoney((onHand.get(i.id) ?? 0) * i.unitCost)}</span> },
    { key: 'status', header: 'Status', sortValue: (i) => statusOf(i), cell: (i) => <StatusBadge status={i.archived ? 'Archived' : statusOf(i)} /> },
    { key: 'action', header: 'Action', cell: (i) => <RowAction label={statusOf(i) !== 'In stock' && !i.archived ? 'Restock' : 'View'} variant={statusOf(i) !== 'In stock' && !i.archived ? 'primary' : 'outline'} onClick={() => panel.open(i.id)} /> },
  ];
  const ledgerColumns: Column<StockMovement>[] = [
    { key: 'ref', header: 'Ref', sortValue: (m) => m.ref, cell: (m) => <span className="font-medium">{m.ref}</span> },
    { key: 'at', header: 'Date', sortValue: (m) => m.at, csv: (m) => m.at, cell: (m) => <span className="whitespace-nowrap">{formatDateTime(m.at)}</span> },
    { key: 'item', header: 'Item', sortValue: (m) => byId(db.inventory, m.itemId)?.sku ?? '', cell: (m) => <RecordLink href={`/inventory-spare-parts?open=${m.itemId}`}>{byId(db.inventory, m.itemId)?.sku ?? '—'}</RecordLink> },
    { key: 'type', header: 'Type', sortValue: (m) => m.type, cell: (m) => m.type },
    { key: 'qty', header: 'Change', sortValue: (m) => m.quantityChange, cell: (m) => <span className={cx('tabular-nums', m.quantityChange > 0 ? 'text-brand-800' : m.quantityChange < 0 ? 'text-red-700' : '')}>{m.type === 'Transfer' ? `${m.quantity} moved` : `${m.quantityChange > 0 ? '+' : ''}${m.quantityChange}`}</span> },
    { key: 'ref2', header: 'Work Order / Route', csv: (m) => (m.workOrderId ? (byId(db.workOrders, m.workOrderId)?.ref ?? '') : [m.fromLocation, m.toLocation].filter(Boolean).join(' → ')), cell: (m) => (m.workOrderId ? <RecordLink href={`/work-orders?open=${m.workOrderId}`}>{byId(db.workOrders, m.workOrderId)?.ref ?? '—'}</RecordLink> : <span className="text-xs text-charcoal-600">{[m.fromLocation, m.toLocation].filter(Boolean).join(' → ') || '—'}</span>) },
    { key: 'reason', header: 'Reason', sortValue: (m) => m.reason, cell: (m) => <span className="line-clamp-1 max-w-[14rem]">{m.reason}</span> },
    { key: 'by', header: 'By', sortValue: (m) => userName(db, m.byUserId), cell: (m) => userName(db, m.byUserId) },
    {
      key: 'action',
      header: '',
      cell: (m) =>
        m.reversedById ? (
          <span className="text-xs text-text-muted">Reversed</span>
        ) : m.reversesId ? (
          <span className="text-xs text-text-muted">Reversal</span>
        ) : canAdjust && !m.workOrderId ? (
          <Button
            size="xs"
            icon={Undo2}
            onClick={async (e) => {
              e.stopPropagation();
              const reason = await prompt({ title: `Reverse ${m.ref}?`, message: 'A new adjustment with the opposite quantity is posted. The original entry is kept in the ledger.', label: 'Reason', confirmLabel: 'Post reversal' });
              if (reason) run(() => reverseMovement(m.id, reason), 'Reversal posted');
            }}
          >
            Reverse
          </Button>
        ) : null,
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        section="Resources"
        title="Inventory & Spare Parts"
        description="Stock on hand, every movement in the ledger and the parts used on your work orders."
        actions={
          can(db, 'resources.manage') ? (
            <Button variant="primary" icon={Plus} onClick={panel.create}>
              Add stock item
            </Button>
          ) : null
        }
      />
      <StatGrid>
        <KpiCard icon={Boxes} label="Active Items" value={active.length} />
        <KpiCard icon={CircleDollarSign} label="Stock Value" value={formatMoneyShort(value)} hint="On hand × unit cost" />
        <KpiCard icon={TriangleAlert} label="Low Stock" value={active.filter((i) => statusOf(i) === 'Low stock').length} tone="warning" />
        <KpiCard icon={PackageX} label="Out of Stock" value={active.filter((i) => statusOf(i) === 'Out of stock').length} tone="danger" />
        <KpiCard icon={PackageMinus} label="Issued to Jobs (30 days)" value={formatMoneyShort(issuedValue)} hint={`${issued30.length} issues`} />
        <KpiCard icon={PackagePlus} label="Receipts (30 days)" value={db.movements.filter((m) => m.type === 'Receipt' && withinDays(m.at, 30, now)).length} />
      </StatGrid>
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_22.5rem]">
        <Panel>
          <Tabs<'stock' | 'ledger'>
            value={view}
            onChange={setView}
            className="mb-4"
            tabs={[
              { id: 'stock', label: 'Stock', count: items.length },
              { id: 'ledger', label: 'Stock ledger', count: db.movements.length },
            ]}
          />
          {view === 'stock' ? (
            <DataTable
              key="stock"
              rows={items}
              columns={itemColumns}
              searchText={(i) => `${i.sku} ${i.name} ${i.category} ${i.supplier} ${i.binLocation}`}
              searchPlaceholder="Search by SKU, item, category or supplier…"
              tabs={[
                { id: 'active', label: 'Active', filter: (i) => !i.archived },
                { id: 'low', label: 'Low stock', filter: (i) => !i.archived && statusOf(i) === 'Low stock' },
                { id: 'out', label: 'Out of stock', filter: (i) => !i.archived && statusOf(i) === 'Out of stock' },
                { id: 'archived', label: 'Archived', filter: (i) => i.archived },
              ]}
              filters={[{ id: 'cat', label: 'All categories', options: Array.from(new Set(items.map((i) => i.category))).sort().map((c) => ({ value: c, label: c })), predicate: (i, v) => i.category === v }]}
              onRowClick={(i) => panel.open(i.id)}
              exportName="inventory"
              emptyTitle="No stock items"
            />
          ) : (
            <>
              <InlineNotice title="Append-only ledger" className="mb-3">
                <span className="inline-flex items-center gap-1">
                  <Lock aria-hidden size={13} /> Movements cannot be edited or deleted. Mistakes are corrected with a reversing entry{canAdjust ? '' : ' (owners, administrators and operations managers only)'}.
                </span>
              </InlineNotice>
              <DataTable
                key="ledger"
                rows={db.movements}
                columns={ledgerColumns}
                searchText={(m) => `${m.ref} ${byId(db.inventory, m.itemId)?.sku ?? ''} ${byId(db.inventory, m.itemId)?.name ?? ''} ${m.reason} ${byId(db.workOrders, m.workOrderId)?.ref ?? ''}`}
                searchPlaceholder="Search by reference, item, reason or work order…"
                tabs={[{ id: 'all', label: 'All', filter: () => true }, ...(['Receipt', 'Issue', 'Return', 'Transfer', 'Adjustment'] as const).map((t) => ({ id: t, label: `${t}s`, filter: (m: StockMovement) => m.type === t }))]}
                exportName="stock-ledger"
                initialSort={{ key: 'at', dir: 'desc' }}
                pageSize={10}
                compact
              />
            </>
          )}
        </Panel>
        <div className="space-y-5">
          <Panel title="Reorder Now">
            <ul className="space-y-2.5">
              {active
                .filter((i) => statusOf(i) !== 'In stock')
                .map((i) => (
                  <li key={i.id}>
                    <button type="button" onClick={() => panel.open(i.id)} className="flex w-full items-center justify-between gap-3 rounded-lg text-left text-sm hover:bg-mineral-50">
                      <span className="min-w-0">
                        <span className="block truncate font-medium">{i.name}</span>
                        <span className="block text-xs text-text-muted">
                          {i.sku} · reorder at {i.reorderLevel} · {i.supplier}
                        </span>
                      </span>
                      <StatusBadge status={statusOf(i)} />
                    </button>
                  </li>
                ))}
            </ul>
            {active.every((i) => statusOf(i) === 'In stock') ? <p className="text-sm text-text-muted">All items are above their reorder level.</p> : null}
            <p className="mt-3 text-[0.7rem] text-text-muted">Purchase orders to suppliers are not connected — record a receipt when stock arrives.</p>
          </Panel>
          <Panel title="Stock Value by Category">
            <HBarList items={byCategory} format={formatMoneyShort} />
          </Panel>
        </div>
      </div>
      {panel.isNew ? <ItemForm onClose={panel.close} /> : null}
      {editing ? <ItemForm key={selected.id} record={selected} onClose={() => panel.setTab()} /> : null}
      {selected && !editing ? <ItemDrawer key={selected.id} db={db} item={selected} onClose={panel.close} onEdit={() => panel.setTab('edit')} /> : null}
    </div>
  );
}
