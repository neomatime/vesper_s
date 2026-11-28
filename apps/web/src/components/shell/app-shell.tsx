'use client';

import {
  Bell,
  ChevronDown,
  FlaskConical,
  History,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  RotateCcw,
  Search,
  Settings,
  UserRound,
  X,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from 'react';
import { markNotificationsRead, resetDemo, selectSite, switchDemoUser } from '@/data/actions';
import {
  byId,
  currentRole,
  currentUser,
  customerName,
  deriveAlerts,
  isOpenRequest,
  trialDaysLeft,
} from '@/data/selectors';
import { getPersistError, useDatabase } from '@/data/store';
import type { Database } from '@/data/types';
import { useNow } from '@/hooks/use-now';
import { operationalNavigation } from '../navigation/navigation';
import { MenuItem, PageSkeleton, Popover } from '../ui/layout';
import { ThemeToggle } from './theme-toggle';
import { FeedbackProvider, InlineNotice, Modal, useFeedback } from '../ui/overlay';
import { Avatar, Badge, Input, cx } from '../ui/primitives';

/* ==================================================================== wordmark */

function Wordmark() {
  return (
    <Link href="/overview" className="flex shrink-0 items-center gap-2.5" aria-label="VESPER S — Overview">
      <span className="text-[1.05rem] font-normal tracking-[0.3em] text-charcoal-900 sm:text-[1.15rem] sm:tracking-[0.42em]">VESPER</span>
      <span className="inline-flex h-7.5 w-7.5 items-center justify-center rounded-md bg-brand-800 text-[0.95rem] font-medium text-white">S</span>
    </Link>
  );
}

/* ==================================================================== global search */

interface SearchResult {
  id: string;
  title: string;
  subtitle: string;
  kind: string;
  href: string;
}

function buildIndex(db: Database): SearchResult[] {
  return [
    ...db.requests.map((r) => ({ id: r.id, kind: 'Service request', title: `${r.ref} · ${r.title}`, subtitle: customerName(db, r.customerId), href: `/service-requests?open=${r.id}` })),
    ...db.workOrders.map((w) => ({ id: w.id, kind: 'Work order', title: `${w.ref} · ${w.title}`, subtitle: customerName(db, w.customerId), href: `/work-orders?open=${w.id}` })),
    ...db.quotations.map((q) => ({ id: q.id, kind: 'Quotation', title: `${q.ref} · ${q.title}`, subtitle: customerName(db, q.customerId), href: `/quotations?open=${q.id}` })),
    ...db.invoices.filter((i) => i.ref).map((i) => ({ id: i.id, kind: 'Invoice', title: i.ref!, subtitle: customerName(db, i.customerId), href: `/invoices-payments?open=${i.id}` })),
    ...db.customers.map((c) => ({ id: c.id, kind: 'Customer', title: c.name, subtitle: c.commodity, href: `/customers?open=${c.id}` })),
    ...db.equipment.map((e) => ({ id: e.id, kind: 'Equipment', title: `${e.tag} · ${e.name}`, subtitle: `${e.make} ${e.model}`, href: `/equipment-repairs?open=${e.id}` })),
    ...db.technicians.map((t) => ({ id: t.id, kind: 'Technician', title: t.name, subtitle: t.trade, href: `/technicians?open=${t.id}` })),
    ...db.teams.map((t) => ({ id: t.id, kind: 'Field team', title: t.name, subtitle: t.specialty, href: `/field-teams?open=${t.id}` })),
    ...db.inventory.map((i) => ({ id: i.id, kind: 'Inventory', title: `${i.sku} · ${i.name}`, subtitle: i.category, href: `/inventory-spare-parts?open=${i.id}` })),
    ...db.agreements.map((a) => ({ id: a.id, kind: 'Agreement', title: `${a.ref} · ${a.title}`, subtitle: customerName(db, a.customerId), href: `/service-agreements?open=${a.id}` })),
    ...db.providers.map((p) => ({ id: p.id, kind: 'Service provider', title: p.name, subtitle: p.specialty, href: `/service-providers?open=${p.id}` })),
  ];
}

function GlobalSearch({ db }: { db: Database }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const router = useRouter();
  const index = useMemo(() => buildIndex(db), [db]);
  const q = query.trim().toLowerCase();
  const results = q ? index.filter((r) => `${r.title} ${r.subtitle} ${r.kind}`.toLowerCase().includes(q)).slice(0, 12) : [];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const go = (result?: SearchResult) => {
    if (!result) return;
    setOpen(false);
    setQuery('');
    router.push(result.href);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="hidden h-10 w-full max-w-[29rem] items-center gap-2.5 rounded-xl border border-border bg-surface px-3 text-left text-sm text-charcoal-500 transition-colors duration-150 hover:border-border-strong md:flex"
      >
        <Search aria-hidden size={17} strokeWidth={1.7} className="text-charcoal-700" />
        <span className="flex-1 truncate">Search requests, work orders, equipment…</span>
        <kbd className="rounded-md border border-border bg-mineral-50 px-1.5 py-0.5 font-sans text-[0.7rem] text-charcoal-700">Ctrl K</kbd>
      </button>
      <button type="button" onClick={() => setOpen(true)} aria-label="Search" className="inline-flex h-9 w-9 items-center justify-center rounded-lg hover:bg-mineral-50 md:hidden">
        <Search aria-hidden size={18} />
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title="Search" description="Find any record in this workspace." size="lg">
        <Input
          data-autofocus
          type="search"
          aria-label="Search records"
          placeholder="Type a reference, customer, equipment tag, person…"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
          }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') {
              e.preventDefault();
              setActive((a) => Math.min(a + 1, results.length - 1));
            }
            if (e.key === 'ArrowUp') {
              e.preventDefault();
              setActive((a) => Math.max(a - 1, 0));
            }
            if (e.key === 'Enter') go(results[active]);
          }}
        />
        <ul className="mt-3 min-h-[8rem]" role="listbox" aria-label="Results">
          {results.map((r, i) => (
            <li key={`${r.kind}-${r.id}`} role="option" aria-selected={i === active}>
              <button
                type="button"
                onMouseEnter={() => setActive(i)}
                onClick={() => go(r)}
                className={cx('flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left', i === active ? 'bg-brand-50' : 'hover:bg-mineral-50')}
              >
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium text-charcoal-900">{r.title}</span>
                  <span className="block truncate text-xs text-text-muted">{r.subtitle}</span>
                </span>
                <Badge tone="neutral">{r.kind}</Badge>
              </button>
            </li>
          ))}
          {q && results.length === 0 ? <li className="py-8 text-center text-sm text-text-muted">No records match “{query}”.</li> : null}
          {!q ? <li className="py-8 text-center text-sm text-text-muted">Search across requests, work orders, quotations, invoices, customers, equipment, people and stock.</li> : null}
        </ul>
      </Modal>
    </>
  );
}

/* ==================================================================== notifications */

function Notifications({ db }: { db: Database }) {
  const now = useNow();
  const router = useRouter();
  const alerts = useMemo(() => deriveAlerts(db, now), [db, now]);
  const unread = alerts.filter((a) => !db.readNotificationIds.includes(a.id));
  return (
    <Popover
      className="w-[min(24rem,calc(100vw-2rem))] p-0"
      trigger={({ open, toggle, id }) => (
        <button
          type="button"
          onClick={toggle}
          aria-expanded={open}
          aria-controls={id}
          aria-label={`Notifications${unread.length ? `, ${unread.length} unread` : ''}`}
          className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl text-charcoal-800 transition-colors duration-150 hover:bg-mineral-50"
        >
          <Bell aria-hidden size={20} strokeWidth={1.6} />
          {unread.length ? (
            <span className="absolute right-1.5 top-1.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[0.62rem] font-semibold text-white">
              {unread.length > 9 ? '9+' : unread.length}
            </span>
          ) : null}
        </button>
      )}
    >
      {(close) => (
        <div>
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <p className="text-sm font-medium text-charcoal-900">Notifications</p>
            <button
              type="button"
              disabled={!unread.length}
              onClick={() => markNotificationsRead(unread.map((a) => a.id))}
              className="text-xs font-medium text-brand-700 hover:underline disabled:text-charcoal-400 disabled:no-underline"
            >
              Mark all read
            </button>
          </div>
          <ul className="vs-scroll max-h-96 overflow-y-auto p-1.5">
            {alerts.length === 0 ? <li className="px-3 py-8 text-center text-sm text-text-muted">You’re all caught up.</li> : null}
            {alerts.map((alert) => {
              const isUnread = !db.readNotificationIds.includes(alert.id);
              return (
                <li key={alert.id}>
                  <button
                    type="button"
                    onClick={() => {
                      markNotificationsRead([alert.id]);
                      close();
                      router.push(alert.href);
                    }}
                    className="flex w-full items-start gap-3 rounded-lg px-3 py-2.5 text-left hover:bg-mineral-50"
                  >
                    <span
                      aria-hidden
                      className={cx('mt-1.5 h-2 w-2 shrink-0 rounded-full', alert.tone === 'danger' ? 'bg-red-500' : alert.tone === 'warning' ? 'bg-amber-500' : 'bg-sky-500', !isUnread && 'opacity-30')}
                    />
                    <span className="min-w-0">
                      <span className={cx('block text-sm', isUnread ? 'font-medium text-charcoal-900' : 'text-charcoal-700')}>{alert.title}</span>
                      <span className="block truncate text-xs text-text-muted">{alert.detail}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          <p className="border-t border-border px-4 py-2.5 text-[0.7rem] text-text-muted">Alerts are derived from your current records. Email and push delivery are not connected yet.</p>
        </div>
      )}
    </Popover>
  );
}

/* ==================================================================== demo controls */

function DemoMenu({ db }: { db: Database }) {
  const { confirm, toast } = useFeedback();
  const router = useRouter();
  return (
    <Popover
      className="w-80"
      trigger={({ open, toggle, id }) => (
        <button
          type="button"
          onClick={toggle}
          aria-expanded={open}
          aria-controls={id}
          className="hidden h-8 items-center gap-1.5 rounded-lg border border-dashed border-amber-300 bg-amber-50/70 px-2.5 text-xs font-medium text-amber-800 transition-colors duration-150 hover:bg-amber-50 sm:inline-flex"
        >
          <FlaskConical aria-hidden size={14} />
          Demo data
        </button>
      )}
    >
      {(close) => (
        <div className="p-1.5">
          <p className="px-1.5 text-sm font-medium text-charcoal-900">Demonstration workspace</p>
          <p className="mt-1 px-1.5 text-xs leading-relaxed text-charcoal-600">
            All organisations, people and figures are fictional and stored only in this browser. Nothing is sent to a server. Signed-in access and permissions are simulated.
          </p>
          <p className="mt-3 px-1.5 text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-text-muted">View as demo user</p>
          <div className="mt-1 max-h-56 overflow-y-auto">
            {db.users
              .filter((u) => u.status === 'Active')
              .map((user) => (
                <MenuItem
                  key={user.id}
                  active={user.id === db.currentUserId}
                  onClick={() => {
                    switchDemoUser(user.id);
                    close();
                    toast('info', `Viewing as ${user.name}`, byId(db.roles, user.roleId)?.name);
                  }}
                >
                  <span className="min-w-0">
                    <span className="block truncate">{user.name}</span>
                    <span className="block truncate text-xs font-normal text-text-muted">{byId(db.roles, user.roleId)?.name}</span>
                  </span>
                </MenuItem>
              ))}
          </div>
          <div className="mt-1.5 border-t border-border pt-1.5">
            <MenuItem
              icon={RotateCcw}
              tone="danger"
              onClick={async () => {
                close();
                const ok = await confirm({
                  title: 'Reset demo data?',
                  message: 'Every change you made in this browser will be replaced with fresh demonstration data. This cannot be undone.',
                  confirmLabel: 'Reset data',
                  tone: 'danger',
                });
                if (ok) {
                  resetDemo();
                  router.push('/overview');
                  toast('success', 'Demo data reset');
                }
              }}
            >
              Reset demo data
            </MenuItem>
          </div>
        </div>
      )}
    </Popover>
  );
}

/* ==================================================================== user menu */

function UserMenu({ db }: { db: Database }) {
  const user = currentUser(db);
  const router = useRouter();
  const pathname = usePathname();
  const { confirm } = useFeedback();
  const items = [
    { href: '/my-profile', label: 'My Profile', icon: UserRound },
    { href: '/settings', label: 'Settings', icon: Settings },
    { href: '/activity-history', label: 'Activity History', icon: History },
  ];
  return (
    <Popover
      className="w-60"
      trigger={({ open, toggle, id }) => (
        <button
          type="button"
          onClick={toggle}
          aria-expanded={open}
          aria-controls={id}
          aria-label="Account menu"
          className="flex items-center gap-2.5 rounded-xl py-1 pl-1 pr-2 transition-colors duration-150 hover:bg-mineral-50"
        >
          <Avatar name={user.name} />
          <span className="hidden text-left lg:block">
            <span className="block text-sm font-medium leading-tight text-charcoal-900">{user.name}</span>
            <span className="block text-[0.8rem] leading-tight text-charcoal-600">{user.jobTitle}</span>
          </span>
          <ChevronDown aria-hidden size={15} className="hidden text-charcoal-700 lg:block" />
        </button>
      )}
    >
      {(close) => (
        <div role="menu" aria-label="Account">
          <div className="px-3 pb-2 pt-1.5 lg:hidden">
            <p className="text-sm font-medium">{user.name}</p>
            <p className="text-xs text-text-muted">{currentRole(db)?.name}</p>
          </div>
          {items.map((item) => (
            <MenuItem
              key={item.href}
              icon={item.icon}
              active={pathname.startsWith(item.href)}
              onClick={() => {
                close();
                router.push(item.href);
              }}
            >
              {item.label}
            </MenuItem>
          ))}
          <div className="my-1.5 border-t border-border" />
          <MenuItem
            icon={LogOut}
            onClick={async () => {
              close();
              const ok = await confirm({
                title: 'Sign out?',
                message: 'Authentication is not connected yet, so there is no live session to end. You will be taken to the sign-in page; your demo data stays in this browser.',
                confirmLabel: 'Go to sign-in',
              });
              if (ok) router.push('/sign-in');
            }}
          >
            Sign Out
          </MenuItem>
        </div>
      )}
    </Popover>
  );
}

/* ==================================================================== top bar */

function TopBar({ db, onMenu, showMenuButton }: { db: Database; onMenu?: () => void; showMenuButton: boolean }) {
  return (
    <header className="sticky top-0 z-40 px-3 pt-3 sm:px-4">
      <div className="flex h-16 items-center gap-1 rounded-2xl border border-black/[0.04] bg-surface/95 px-3 shadow-[0_1px_2px_rgba(16,24,20,0.04),0_10px_30px_-14px_rgba(16,24,20,0.14)] backdrop-blur sm:gap-3 sm:px-5">
        {showMenuButton ? (
          <button type="button" onClick={onMenu} aria-label="Open navigation" className="inline-flex h-9 w-9 items-center justify-center rounded-lg hover:bg-mineral-50 lg:hidden">
            <Menu aria-hidden size={20} />
          </button>
        ) : null}
        <Wordmark />
        <span className="hidden border-l border-border pl-4 text-sm text-charcoal-700 xl:inline">Mining Service Providers</span>
        <div className="flex min-w-0 flex-1 justify-end px-1 md:justify-center md:px-2">
          <GlobalSearch db={db} />
        </div>
        <DemoMenu db={db} />
        <ThemeToggle />
        <Notifications db={db} />
        <UserMenu db={db} />
      </div>
    </header>
  );
}

/* ==================================================================== sidebar */

/** Collapsed/expanded preference, remembered in this browser. */
const SIDEBAR_KEY = 'vesper-s:sidebar-collapsed';
const sidebarListeners = new Set<() => void>();
let sidebarFallback = false;
function subscribeSidebar(listener: () => void) {
  sidebarListeners.add(listener);
  return () => {
    sidebarListeners.delete(listener);
  };
}
const readSidebar = () => {
  try {
    return window.localStorage.getItem(SIDEBAR_KEY) === '1';
  } catch {
    return sidebarFallback;
  }
};
function setSidebarCollapsed(value: boolean) {
  sidebarFallback = value;
  try {
    window.localStorage.setItem(SIDEBAR_KEY, value ? '1' : '0');
  } catch {
    // Storage unavailable: the in-memory fallback above keeps the toggle working.
  }
  sidebarListeners.forEach((l) => l());
}
function useSidebarCollapsed() {
  return useSyncExternalStore(subscribeSidebar, readSidebar, () => false);
}

function SidebarNav({ db, onNavigate, collapsed = false, onToggle }: { db: Database; onNavigate?: () => void; collapsed?: boolean; onToggle?: () => void }) {
  const pathname = usePathname();
  const now = useNow();
  const badges: Record<string, number> = {
    'service-requests': db.requests.filter((r) => isOpenRequest(r) && ['New', 'Triage', 'Assessment'].includes(r.status) && (db.selectedSiteId === 'all' || r.siteId === db.selectedSiteId)).length,
    quotations: db.quotations.filter((q) => q.status === 'Sent' && (db.selectedSiteId === 'all' || q.siteId === db.selectedSiteId)).length,
  };
  const days = trialDaysLeft(db, now);
  return (
    <div className="flex h-full flex-col">
      <div className={cx('flex items-center gap-3', collapsed ? 'justify-center' : 'px-1')}>
        <Image src="/images/org-thumb.webp" alt="" width={44} height={44} title={collapsed ? db.organisation.tradingName : undefined} className={cx('rounded-lg object-cover', collapsed ? 'h-10 w-10' : 'h-11 w-11')} />
        {collapsed ? null : (
          <div className="min-w-0">
            <p className="truncate text-[0.95rem] font-medium text-charcoal-900">{db.organisation.tradingName}</p>
            <p className="truncate text-[0.78rem] text-charcoal-600">Mining Service Providers</p>
          </div>
        )}
      </div>
      <nav aria-label="Main" className="mt-4 flex-1">
        {operationalNavigation.map((group, gi) => (
          <div key={group.label} className={cx(collapsed ? 'py-2' : 'py-3', gi > 0 && 'border-t border-border/80')}>
            {collapsed ? (
              <p className="sr-only">{group.label}</p>
            ) : (
              <p className="px-2.5 pb-1.5 text-[0.7rem] font-medium uppercase tracking-[0.16em] text-charcoal-600">{group.label}</p>
            )}
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                const Icon = item.icon;
                const badge = badges[item.slug];
                return (
                  <li key={item.slug}>
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      aria-current={active ? 'page' : undefined}
                      aria-label={collapsed ? `${item.title}${badge ? ` (${badge})` : ''}` : undefined}
                      title={collapsed ? item.title : undefined}
                      className={cx(
                        'relative flex items-center rounded-lg py-2 text-[0.9rem] transition-colors duration-150',
                        collapsed ? 'justify-center' : 'gap-3 px-2.5',
                        active ? 'bg-brand-50 font-medium text-brand-800' : 'text-charcoal-800 hover:bg-mineral-50',
                      )}
                    >
                      <Icon aria-hidden size={18} strokeWidth={1.6} className={active ? 'text-brand-700' : 'text-charcoal-700'} />
                      {collapsed ? (
                        badge ? <span aria-hidden className="absolute right-2 top-1.5 h-2 w-2 rounded-full bg-brand-600" /> : null
                      ) : (
                        <>
                          <span className="flex-1 truncate">{item.title}</span>
                          {badge ? (
                            <span className="inline-flex h-5.5 min-w-5.5 items-center justify-center rounded-full bg-mineral-100 px-1.5 text-[0.72rem] font-medium text-charcoal-800">{badge}</span>
                          ) : null}
                        </>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
      {db.subscription.status === 'Trial' && !collapsed ? (
        <Link
          href="/settings?tab=billing"
          onClick={onNavigate}
          className="mt-2 block rounded-xl border border-brand-100 bg-brand-50/60 px-3 py-2.5 text-xs text-brand-900 transition-colors duration-150 hover:bg-brand-50"
        >
          <span className="block font-medium">{db.subscription.plan} trial</span>
          <span className="block text-brand-800/80">
            {days} {days === 1 ? 'day' : 'days'} left · Billing & Subscription
          </span>
        </Link>
      ) : null}
      {onToggle ? (
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={!collapsed}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className={cx(
            'mt-2 flex items-center gap-2 rounded-lg py-2 text-sm text-charcoal-600 transition-colors duration-150 hover:bg-mineral-50 hover:text-charcoal-900',
            collapsed ? 'justify-center' : 'px-2.5',
          )}
        >
          {collapsed ? <PanelLeftOpen aria-hidden size={18} strokeWidth={1.6} /> : <PanelLeftClose aria-hidden size={18} strokeWidth={1.6} />}
          {collapsed ? null : 'Collapse'}
        </button>
      ) : null}
    </div>
  );
}

/* ==================================================================== shell */

function StorageWarning() {
  const error = getPersistError();
  if (!error) return null;
  return (
    <InlineNotice tone="warning" title="Changes can’t be saved in this browser" className="mb-4">
      Browser storage is unavailable ({error}). You can keep working, but changes will be lost when the page reloads.
    </InlineNotice>
  );
}

function ShellFrame({ db, withSidebar, children }: { db: Database; withSidebar: boolean; children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const collapsed = useSidebarCollapsed();
  // The site selector was removed from the UI, so never leave data filtered to one site.
  useEffect(() => {
    if (db.selectedSiteId !== 'all') selectSite('all');
  }, [db.selectedSiteId]);
  return (
    <div className="min-h-screen bg-background">
      <a href="#main" className="sr-only z-[100] rounded-md bg-surface px-4 py-2 shadow-floating focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Skip to content
      </a>
      <TopBar db={db} showMenuButton={withSidebar} onMenu={() => setMobileOpen(true)} />
      <div className={cx('mx-auto flex gap-5 px-3 pb-10 pt-4 sm:px-4', withSidebar ? 'max-w-[1720px]' : 'max-w-[1600px]')}>
        {withSidebar ? (
          <aside className={cx('hidden shrink-0 transition-[width] duration-200 ease-out lg:block', collapsed ? 'w-[4.25rem]' : 'w-[15.5rem]')}>
            <div
              className={cx(
                'vs-scroll sticky top-[5.5rem] max-h-[calc(100vh-6.5rem)] overflow-y-auto rounded-2xl border border-black/[0.04] bg-surface shadow-[0_1px_2px_rgba(16,24,20,0.04),0_10px_30px_-14px_rgba(16,24,20,0.14)]',
                collapsed ? 'p-2' : 'p-3.5',
              )}
            >
              <SidebarNav db={db} collapsed={collapsed} onToggle={() => setSidebarCollapsed(!collapsed)} />
            </div>
          </aside>
        ) : null}
        <main id="main" tabIndex={-1} className="min-w-0 flex-1 outline-none">
          <StorageWarning />
          {children}
        </main>
      </div>
      {withSidebar && mobileOpen ? (
        <div className="fixed inset-0 z-[75] lg:hidden">
          <div className="vs-fade absolute inset-0 bg-black/40" onClick={() => setMobileOpen(false)} aria-hidden />
          <div role="dialog" aria-modal="true" aria-label="Navigation" className="vs-drawer absolute inset-y-2 left-2 w-[17rem] overflow-y-auto rounded-2xl bg-surface p-4 shadow-floating">
            <button type="button" onClick={() => setMobileOpen(false)} aria-label="Close navigation" className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-lg hover:bg-mineral-50">
              <X aria-hidden size={18} />
            </button>
            <SidebarNav db={db} onNavigate={() => setMobileOpen(false)} />
          </div>
        </div>
      ) : null}
    </div>
  );
}

/**
 * Application frame: floating top bar and (for operational pages) the floating sidebar.
 * Children mount only after the browser data store has loaded; until then a skeleton
 * renders (this is also the server-rendered output).
 */
export function AppShell({ children, withSidebar = true }: { children: ReactNode; withSidebar?: boolean }) {
  const db = useDatabase();
  if (!db) {
    return (
      <div className="min-h-screen bg-background">
        <div className="px-3 pt-3 sm:px-4">
          <div className="h-16 rounded-2xl bg-surface shadow-subtle" />
        </div>
        <div className="mx-auto flex max-w-[1720px] gap-5 px-3 pt-4 sm:px-4">
          {withSidebar ? <div className="hidden h-[70vh] w-[15.5rem] shrink-0 rounded-2xl bg-surface shadow-subtle lg:block" /> : null}
          <div className="min-w-0 flex-1">
            <PageSkeleton />
          </div>
        </div>
      </div>
    );
  }
  return (
    <FeedbackProvider>
      <ShellFrame db={db} withSidebar={withSidebar}>
        {children}
      </ShellFrame>
    </FeedbackProvider>
  );
}

