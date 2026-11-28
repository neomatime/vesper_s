/**
 * Domain model for the VESPER S web application.
 *
 * These shapes are the contract between the UI and the data service. Today they are
 * served by the browser-persisted demonstration store (`store.ts`); when the API exposes
 * these resources the same shapes will be returned by `@vesper-s/api-client`.
 *
 * Derived values (stock on hand, invoice totals, payment status, SLA state, progress) are
 * never stored — they are computed in `selectors.ts` from the underlying records.
 */

export type ID = string;
export type ISODate = string;

export interface BaseRecord {
  id: ID;
  createdAt: ISODate;
  updatedAt: ISODate;
}

export type Priority = 'Urgent' | 'High' | 'Normal' | 'Low';
export const priorities: Priority[] = ['Urgent', 'High', 'Normal', 'Low'];

export type ServiceType =
  | 'Repair'
  | 'Maintenance'
  | 'Inspection'
  | 'Installation'
  | 'Breakdown'
  | 'Calibration';
export const serviceTypes: ServiceType[] = [
  'Repair',
  'Maintenance',
  'Inspection',
  'Installation',
  'Breakdown',
  'Calibration',
];

/* --------------------------------------------------------------------- organisation */

export type PermissionKey =
  | 'requests.manage'
  | 'workorders.manage'
  | 'dispatch.manage'
  | 'commercial.manage'
  | 'finance.manage'
  | 'resources.manage'
  | 'inventory.adjust'
  | 'reports.manage'
  | 'settings.manage'
  | 'users.manage'
  | 'billing.manage';

export interface Role extends BaseRecord {
  name: string;
  description: string;
  permissions: PermissionKey[];
  /** System roles cannot be deleted or renamed. */
  system: boolean;
}

export interface User extends BaseRecord {
  name: string;
  email: string;
  phone: string;
  jobTitle: string;
  roleId: ID;
  status: 'Active' | 'Invited' | 'Suspended';
  /** Empty means access to all sites. */
  siteIds: ID[];
  lastActiveAt?: ISODate;
}

export interface OrganisationSettings {
  name: string;
  tradingName: string;
  registrationNumber: string;
  vatNumber: string;
  industry: string;
  headOffice: string;
  email: string;
  phone: string;
  accent: string;
  timezone: string;
  dateFormat: string;
  timeFormat: '24-hour' | '12-hour';
  language: string;
  currency: 'ZAR';
  vatRate: number;
  defaultPriority: Priority;
  defaultSlaHours: number;
  country: string;
  complianceFramework: string;
  invoicePrefix: string;
  paymentTermsDays: number;
}

export interface SlaRule extends BaseRecord {
  name: string;
  priority: Priority;
  responseHours: number;
  resolutionHours: number;
  appliesTo: 'All customers' | 'Agreement customers' | 'Non-agreement customers';
  active: boolean;
}

export interface WorkflowRule extends BaseRecord {
  name: string;
  description: string;
  enabled: boolean;
}

export interface NotificationPreference {
  id: string;
  event: string;
  inApp: boolean;
  email: boolean;
}

export interface SecuritySettings {
  mfaRequired: boolean;
  sessionTimeoutMinutes: number;
  passwordMinLength: number;
  allowedEmailDomains: string;
}

export interface Subscription {
  plan: 'Starter' | 'Professional' | 'Business' | 'Enterprise';
  status: 'Trial' | 'Active' | 'Past due' | 'Cancelled';
  trialStartedAt: ISODate;
  trialEndsAt: ISODate;
  seats: number;
  sites: number;
}

/* --------------------------------------------------------------------- customers */

export interface Customer extends BaseRecord {
  code: string;
  name: string;
  group: string;
  commodity: string;
  status: 'Active' | 'Prospect' | 'On hold' | 'Inactive';
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  vatNumber: string;
  billingAddress: string;
  paymentTermsDays: number;
  notes: string;
}

export interface Site extends BaseRecord {
  code: string;
  name: string;
  customerId: ID;
  region: string;
  kind: 'Open pit' | 'Underground' | 'Processing plant' | 'Workshop yard';
  /** Position on the schematic site map (0–100), not geographic coordinates. */
  mapX: number;
  mapY: number;
  active: boolean;
}

/* --------------------------------------------------------------------- operations */

export type RequestStatus =
  | 'New'
  | 'Triage'
  | 'Assessment'
  | 'Awaiting Quotation'
  | 'Awaiting Approval'
  | 'Approved'
  | 'Scheduled'
  | 'In Progress'
  | 'Closed'
  | 'Cancelled';
export const requestStatuses: RequestStatus[] = [
  'New',
  'Triage',
  'Assessment',
  'Awaiting Quotation',
  'Awaiting Approval',
  'Approved',
  'Scheduled',
  'In Progress',
  'Closed',
  'Cancelled',
];

export interface ServiceRequest extends BaseRecord {
  ref: string;
  title: string;
  description: string;
  customerId: ID;
  siteId: ID;
  equipmentId?: ID;
  serviceType: ServiceType;
  priority: Priority;
  status: RequestStatus;
  channel: 'Phone' | 'Email' | 'Customer portal' | 'On site';
  reportedBy: string;
  slaDueAt: ISODate;
  agreementId?: ID;
  quotationId?: ID;
  workOrderId?: ID;
  cancelReason?: string;
}

export type WorkOrderStatus =
  | 'Draft'
  | 'Approved'
  | 'Scheduled'
  | 'In Progress'
  | 'Awaiting Parts'
  | 'Awaiting Approval'
  | 'Completed'
  | 'Verified'
  | 'Closed'
  | 'Cancelled';
export const workOrderStatuses: WorkOrderStatus[] = [
  'Draft',
  'Approved',
  'Scheduled',
  'In Progress',
  'Awaiting Parts',
  'Awaiting Approval',
  'Completed',
  'Verified',
  'Closed',
  'Cancelled',
];

export interface WorkOrderTask {
  id: ID;
  title: string;
  done: boolean;
}

export interface WorkOrderPart {
  id: ID;
  itemId: ID;
  quantity: number;
  /** Stock-ledger movement that issued the part. */
  movementId: ID;
}

export interface WorkOrderNote {
  id: ID;
  at: ISODate;
  authorId: ID;
  kind: 'Note' | 'Evidence';
  text: string;
}

export interface WorkOrder extends BaseRecord {
  ref: string;
  title: string;
  description: string;
  requestId?: ID;
  quotationId?: ID;
  agreementId?: ID;
  customerId: ID;
  siteId: ID;
  equipmentId?: ID;
  serviceType: ServiceType;
  priority: Priority;
  status: WorkOrderStatus;
  teamId?: ID;
  workshopId?: ID;
  providerId?: ID;
  scheduledStart?: ISODate;
  scheduledEnd?: ISODate;
  dueAt: ISODate;
  labourHours: number;
  tasks: WorkOrderTask[];
  parts: WorkOrderPart[];
  notes: WorkOrderNote[];
  completedAt?: ISODate;
  verifiedAt?: ISODate;
  closedAt?: ISODate;
  invoiceId?: ID;
  dispatchedAt?: ISODate;
}

export interface Team extends BaseRecord {
  name: string;
  leadId?: ID;
  specialty: string;
  vehicle: string;
  status: 'On Site' | 'In Transit' | 'Available' | 'Off Duty';
  /** Last reported location — entered by a dispatcher, not GPS. */
  lastKnownSiteId?: ID;
  lastReportedAt?: ISODate;
}

export interface Certification {
  id: ID;
  name: string;
  expiresAt: ISODate;
}

export interface Technician extends BaseRecord {
  employeeNo: string;
  name: string;
  trade: string;
  teamId?: ID;
  phone: string;
  email: string;
  status: 'Active' | 'On Leave' | 'Inactive';
  skills: string[];
  certifications: Certification[];
  hourlyRate: number;
  leaveUntil?: ISODate;
}

export interface Equipment extends BaseRecord {
  tag: string;
  name: string;
  category: string;
  make: string;
  model: string;
  serialNumber: string;
  customerId: ID;
  siteId: ID;
  status: 'Operational' | 'Under Repair' | 'Awaiting Parts' | 'Out of Service' | 'Decommissioned';
  criticality: 'Critical' | 'High' | 'Medium' | 'Low';
  operatingHours: number;
  lastServiceAt?: ISODate;
  nextServiceAt?: ISODate;
}

export interface Workshop extends BaseRecord {
  code: string;
  name: string;
  location: string;
  bays: number;
  manager: string;
  status: 'Operational' | 'Limited' | 'Closed';
  capabilities: string[];
}

/* --------------------------------------------------------------------- inventory */

export interface InventoryItem extends BaseRecord {
  sku: string;
  name: string;
  category: string;
  unit: string;
  unitCost: number;
  reorderLevel: number;
  supplier: string;
  binLocation: string;
  archived: boolean;
}

export type MovementType = 'Receipt' | 'Issue' | 'Return' | 'Transfer' | 'Adjustment';

/**
 * Append-only stock ledger. On-hand quantity is the sum of `quantityChange` per item.
 * Movements are never edited or deleted; a mistake is corrected with a reversing entry.
 */
export interface StockMovement extends BaseRecord {
  ref: string;
  itemId: ID;
  type: MovementType;
  /** Signed change to on-hand quantity (transfers are 0: location change only). */
  quantityChange: number;
  /** Absolute quantity moved, for display. */
  quantity: number;
  at: ISODate;
  byUserId: ID;
  workOrderId?: ID;
  fromLocation?: string;
  toLocation?: string;
  reason: string;
  reversesId?: ID;
  reversedById?: ID;
}

/* --------------------------------------------------------------------- commercial */

export interface LineItem {
  id: ID;
  kind: 'Labour' | 'Parts' | 'Travel' | 'Subcontract' | 'Other';
  description: string;
  quantity: number;
  unitPrice: number;
}

export type QuotationStatus = 'Draft' | 'Sent' | 'Accepted' | 'Declined' | 'Expired' | 'Withdrawn';
export const quotationStatuses: QuotationStatus[] = [
  'Draft',
  'Sent',
  'Accepted',
  'Declined',
  'Expired',
  'Withdrawn',
];

/** An offer from the subscriber (service provider) to one of its customers. */
export interface Quotation extends BaseRecord {
  ref: string;
  title: string;
  customerId: ID;
  siteId: ID;
  requestId?: ID;
  status: QuotationStatus;
  validUntil: ISODate;
  lines: LineItem[];
  notes: string;
  sentAt?: ISODate;
  decidedAt?: ISODate;
  decisionNote?: string;
  workOrderId?: ID;
}

export type AgreementStatus = 'Draft' | 'Active' | 'Suspended' | 'Expired' | 'Terminated';

/** A service agreement between the subscriber and one of its mining customers. */
export interface Agreement extends BaseRecord {
  ref: string;
  title: string;
  customerId: ID;
  siteIds: ID[];
  kind: 'Maintenance contract' | 'Call-out agreement' | 'Full service' | 'Inspection programme';
  status: AgreementStatus;
  startDate: ISODate;
  endDate: ISODate;
  monthlyValue: number;
  responseHours: number;
  resolutionHours: number;
  /** When true, work for covered sites can be approved without a quotation. */
  authorisesWorkWithoutQuote: boolean;
  billing: 'Monthly fixed' | 'Per job' | 'Fixed + call-outs';
  terms: string;
}

export type InvoiceStatus = 'Draft' | 'Issued' | 'Void';

export interface Invoice extends BaseRecord {
  ref?: string;
  customerId: ID;
  workOrderIds: ID[];
  status: InvoiceStatus;
  issueDate?: ISODate;
  dueDate: ISODate;
  lines: LineItem[];
  vatRate: number;
  notes: string;
  voidReason?: string;
  voidedAt?: ISODate;
}

export interface Payment extends BaseRecord {
  ref: string;
  invoiceId: ID;
  amount: number;
  receivedAt: ISODate;
  method: 'EFT' | 'Card' | 'Cash' | 'Cheque';
  reference: string;
  status: 'Recorded' | 'Void';
  voidReason?: string;
  voidedAt?: ISODate;
}

/* --------------------------------------------------------------------- resources */

/** A subcontractor engaged by the subscriber. */
export interface ServiceProvider extends BaseRecord {
  name: string;
  specialty: string;
  contactName: string;
  email: string;
  phone: string;
  status: 'Approved' | 'Pending vetting' | 'Suspended';
  rating: number;
  bbbeeLevel: string;
  insuranceExpiresAt: ISODate;
  rateNote: string;
  regions: string[];
}

/* --------------------------------------------------------------------- intelligence */

export interface SlaAcknowledgement extends BaseRecord {
  /** `wo:<id>` or `sr:<id>` */
  subjectKey: string;
  userId: ID;
  note: string;
  archived: boolean;
}

export interface ComplianceItem extends BaseRecord {
  title: string;
  category: 'Safety file' | 'Inspection' | 'Certification' | 'Insurance' | 'Permit';
  siteId?: ID;
  ownerId: ID;
  dueAt: ISODate;
  status: 'Open' | 'Completed';
  completedAt?: ISODate;
  archived: boolean;
}

export type ReportType =
  | 'Work order summary'
  | 'SLA performance'
  | 'Revenue & invoicing'
  | 'Technician utilisation'
  | 'Inventory valuation'
  | 'Customer activity';
export const reportTypes: ReportType[] = [
  'Work order summary',
  'SLA performance',
  'Revenue & invoicing',
  'Technician utilisation',
  'Inventory valuation',
  'Customer activity',
];

export interface SavedReport extends BaseRecord {
  name: string;
  type: ReportType;
  periodDays: number;
  customerId?: ID;
  ownerId: ID;
  lastRunAt?: ISODate;
}

/* --------------------------------------------------------------------- activity */

export interface Activity {
  id: ID;
  at: ISODate;
  userId: ID;
  action: string;
  entity: string;
  entityId?: ID;
  ref?: string;
  summary: string;
}

/* --------------------------------------------------------------------- database */

export interface Database {
  version: number;
  seededAt: ISODate;
  currentUserId: ID;
  selectedSiteId: ID | 'all';
  counters: Record<string, number>;
  organisation: OrganisationSettings;
  subscription: Subscription;
  security: SecuritySettings;
  notificationPrefs: NotificationPreference[];
  readNotificationIds: string[];
  roles: Role[];
  users: User[];
  slaRules: SlaRule[];
  workflowRules: WorkflowRule[];
  customers: Customer[];
  sites: Site[];
  requests: ServiceRequest[];
  workOrders: WorkOrder[];
  teams: Team[];
  technicians: Technician[];
  equipment: Equipment[];
  workshops: Workshop[];
  inventory: InventoryItem[];
  movements: StockMovement[];
  quotations: Quotation[];
  agreements: Agreement[];
  invoices: Invoice[];
  payments: Payment[];
  providers: ServiceProvider[];
  slaAcks: SlaAcknowledgement[];
  compliance: ComplianceItem[];
  reports: SavedReport[];
  activity: Activity[];
}

export type CollectionKey = {
  [K in keyof Database]: Database[K] extends Array<{ id: ID }> ? K : never;
}[keyof Database];
