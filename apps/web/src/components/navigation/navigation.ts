/**
 * Navigation for the VESPER S web application.
 *
 * `operationalNavigation` drives the dashboard sidebar. Account pages (My Profile,
 * Settings, Activity History, Billing) are deliberately NOT part of it — they are reached
 * through the user menu and rendered in the account area.
 */

export interface NavItem {
  slug: string;
  href: `/${string}`;
  title: string;
  description: string;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

const item = (slug: string, title: string, description: string): NavItem => ({
  slug,
  href: `/${slug}`,
  title,
  description,
});

export const operationalNavigation: NavGroup[] = [
  {
    label: 'Overview',
    items: [item('overview', 'Overview', 'Operational summary across requests, work and teams.')],
  },
  {
    label: 'Operations',
    items: [
      item(
        'service-requests',
        'Service Requests',
        'Capture, triage and convert incoming customer requests.',
      ),
      item(
        'work-orders',
        'Work Orders',
        'Manage approved service work, assign teams and track execution against SLAs.',
      ),
      item(
        'dispatch-scheduling',
        'Dispatch & Scheduling',
        'Plan and dispatch field teams to sites.',
      ),
      item('field-teams', 'Field Teams', 'Team composition, availability and live job progress.'),
      item(
        'equipment-repairs',
        'Equipment & Repairs',
        'Customer equipment register, repairs and maintenance history.',
      ),
    ],
  },
  {
    label: 'Business',
    items: [
      item('quotations', 'Quotations', 'Prepare quotations and track customer approval.'),
      item(
        'service-agreements',
        'Service Agreements',
        'Contracts, service levels and agreement renewals.',
      ),
      item(
        'invoices-payments',
        'Invoices & Payments',
        'Invoice completed work and record customer payments.',
      ),
      item('customers', 'Customers', 'Customer organisations, mine sites and contacts.'),
    ],
  },
  {
    label: 'Resources',
    items: [
      item('technicians', 'Technicians', 'Technician profiles, skills and certifications.'),
      item(
        'inventory-spare-parts',
        'Inventory & Spare Parts',
        'Stock levels and parts used on jobs.',
      ),
      item('workshops', 'Workshops', 'Workshop locations, capacity and in-workshop repairs.'),
      item(
        'service-providers',
        'Service Providers',
        'Subcontractors and partner service providers.',
      ),
    ],
  },
  {
    label: 'Intelligence',
    items: [
      item('performance', 'Performance', 'Team, technician and service performance.'),
      item('slas-compliance', 'SLA & Compliance', 'Service-level compliance and risk of breach.'),
      item('reports', 'Reports', 'Operational and financial reporting.'),
    ],
  },
];

export const accountNavigation: NavItem[] = [
  item('my-profile', 'My Profile', 'Your personal details, password and sign-in methods.'),
  item('settings', 'Settings', 'Organisation settings, roles and preferences.'),
  item('activity-history', 'Activity History', 'Recent actions on your account and organisation.'),
  item('billing', 'Billing', 'Subscription, free-trial status and invoices from VESPER S.'),
];

const allItems = [...operationalNavigation.flatMap((group) => group.items), ...accountNavigation];

export function getNavItem(slug: string): NavItem {
  const found = allItems.find((entry) => entry.slug === slug);
  if (!found) throw new Error(`Unknown navigation slug: ${slug}`);
  return found;
}

export function getNavGroupLabel(slug: string): string {
  return (
    operationalNavigation.find((group) => group.items.some((entry) => entry.slug === slug))
      ?.label ?? 'Account'
  );
}
