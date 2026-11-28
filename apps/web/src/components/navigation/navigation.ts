/**
 * Navigation for the VESPER S web application.
 *
 * `operationalNavigation` is the established sidebar — its groups, order and labels are
 * fixed by the approved design. Account pages (My Profile, Settings, Activity History)
 * are reached only through the profile menu in the top bar.
 */
import {
  Building2,
  CalendarDays,
  ChartColumn,
  ClipboardList,
  FileChartColumn,
  FileCheck,
  FileText,
  Handshake,
  HardHat,
  History,
  House,
  Package,
  Receipt,
  Settings,
  ShieldCheck,
  UserRound,
  Users,
  Warehouse,
  Wrench,
  FilePen,
  type LucideIcon,
} from 'lucide-react';

export interface NavItem {
  slug: string;
  href: `/${string}`;
  title: string;
  description: string;
  icon: LucideIcon;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

const item = (slug: string, title: string, description: string, icon: LucideIcon): NavItem => ({
  slug,
  href: `/${slug}`,
  title,
  description,
  icon,
});

export const operationalNavigation: NavGroup[] = [
  {
    label: 'Overview',
    items: [
      item('overview', 'Overview', 'Manage service requests, repairs, teams and performance across all your mining contracts.', House),
    ],
  },
  {
    label: 'Operations',
    items: [
      item('service-requests', 'Service Requests', 'Capture, triage and approve incoming customer requests before work begins.', FileText),
      item('work-orders', 'Work Orders', 'Manage approved service work, assign teams, track execution progress and monitor completion against SLA commitments.', ClipboardList),
      item('dispatch-scheduling', 'Dispatch & Scheduling', 'Plan, assign and dispatch work across teams, equipment and sites.', CalendarDays),
      item('field-teams', 'Field Teams', 'Team composition, availability and reported status across sites.', Users),
      item('equipment-repairs', 'Equipment & Repairs', 'Customer equipment register, repair history and planned maintenance.', Wrench),
    ],
  },
  {
    label: 'Business',
    items: [
      item('quotations', 'Quotations', 'Prepare quotations for your customers and track their approval.', FilePen),
      item('service-agreements', 'Service Agreements', 'Agreements with your mining customers: coverage, service levels and renewals.', FileCheck),
      item('invoices-payments', 'Invoices & Payments', 'Invoice completed work, record customer payments and track what is outstanding.', Receipt),
      item('customers', 'Customers', 'Customer organisations, mine sites and contacts.', Building2),
    ],
  },
  {
    label: 'Resources',
    items: [
      item('technicians', 'Technicians', 'Technician profiles, skills, certifications and availability.', HardHat),
      item('inventory-spare-parts', 'Inventory & Spare Parts', 'Stock on hand, movements and parts used on work orders.', Package),
      item('workshops', 'Workshops', 'Workshop locations, bay capacity and in-workshop repairs.', Warehouse),
      item('service-providers', 'Service Providers', 'Subcontractors engaged to support your service work.', Handshake),
    ],
  },
  {
    label: 'Intelligence',
    items: [
      item('performance', 'Performance', 'Service, team and commercial performance derived from your records.', ChartColumn),
      item('slas-compliance', 'SLA & Compliance', 'SLA breaches, acknowledgements and compliance obligations.', ShieldCheck),
      item('reports', 'Reports', 'Run, save and export operational and financial reports.', FileChartColumn),
    ],
  },
];

export const accountNavigation: NavItem[] = [
  item('my-profile', 'My Profile', 'Your personal details, preferences and access.', UserRound),
  item('settings', 'Settings', 'Manage your organisation, users, access, system preferences and integrations.', Settings),
  item('activity-history', 'Activity History', 'A read-only record of actions taken in this workspace.', History),
];

const allItems = [...operationalNavigation.flatMap((group) => group.items), ...accountNavigation];

export function getNavItem(slug: string): NavItem {
  const found = allItems.find((entry) => entry.slug === slug);
  if (!found) throw new Error(`Unknown navigation slug: ${slug}`);
  return found;
}

export function getNavGroupLabel(slug: string): string {
  return operationalNavigation.find((group) => group.items.some((entry) => entry.slug === slug))?.label ?? 'Account';
}
