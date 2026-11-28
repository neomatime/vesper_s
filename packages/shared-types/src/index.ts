/**
 * Domain types shared by the VESPER S API, web application and mobile application.
 *
 * These describe the agreed architectural shape only. Persistence models, permission
 * matrices and lifecycle rules are specified in docs/Backend-Schema.md and
 * docs/Security-and-Access.md and will be finalised during implementation.
 */

/** ISO-8601 timestamp string as transported over the API. */
export type IsoDateTime = string;

/** Opaque identifier (UUID) for any persisted record. */
export type Id = string;

// ---------------------------------------------------------------------------- Tenancy

/** Every tenant-owned record carries the organisation it belongs to. */
export interface OrganisationScoped {
  organisationId: Id;
}

export interface Organisation {
  id: Id;
  name: string;
  slug: string;
  createdAt: IsoDateTime;
}

// ------------------------------------------------------------------- Identity & roles

export const AUTH_PROVIDERS = ['email_password', 'google', 'apple'] as const;
export type AuthProvider = (typeof AUTH_PROVIDERS)[number];

/**
 * Organisation roles. A user may belong to several organisations with a different
 * role in each. The detailed permission matrix is still to be specified.
 */
export const ORGANISATION_ROLES = [
  'owner',
  'administrator',
  'operations_manager',
  'supervisor',
  'technician',
] as const;
export type OrganisationRole = (typeof ORGANISATION_ROLES)[number];

export interface User {
  id: Id;
  email: string;
  fullName: string;
  emailVerified: boolean;
  createdAt: IsoDateTime;
}

export interface OrganisationMembership extends OrganisationScoped {
  userId: Id;
  role: OrganisationRole;
  createdAt: IsoDateTime;
}

/** Resolved on every authenticated API request. */
export interface RequestContext {
  userId: Id;
  organisationId: Id;
  role: OrganisationRole;
}

// -------------------------------------------------------------- Subscription & trial

/** Length of the organisation-level free trial. */
export const TRIAL_LENGTH_DAYS = 30;

export const SUBSCRIPTION_STATUSES = [
  'trialing',
  'active',
  'past_due',
  'cancelled',
  'expired',
] as const;
export type SubscriptionStatus = (typeof SUBSCRIPTION_STATUSES)[number];

/**
 * Plan identifiers only. Prices are owned by the billing provider configuration and are
 * never hardcoded in application code.
 */
export interface Subscription extends OrganisationScoped {
  id: Id;
  planId: string;
  status: SubscriptionStatus;
  trialEndsAt: IsoDateTime | null;
  currentPeriodEndsAt: IsoDateTime | null;
}

// ------------------------------------------------------------------------ Work orders

export const WORK_ORDER_STATUSES = [
  'new',
  'scheduled',
  'in_progress',
  'awaiting_parts',
  'awaiting_approval',
  'completed',
  'closed',
] as const;
export type WorkOrderStatus = (typeof WORK_ORDER_STATUSES)[number];

export const WORK_ORDER_PRIORITIES = ['low', 'normal', 'high', 'urgent'] as const;
export type WorkOrderPriority = (typeof WORK_ORDER_PRIORITIES)[number];

/** Shared by the web dispatch views and the mobile job list. */
export interface WorkOrderSummary extends OrganisationScoped {
  id: Id;
  reference: string;
  title: string;
  status: WorkOrderStatus;
  priority: WorkOrderPriority;
  customerName: string | null;
  siteName: string | null;
  assignedTechnicianIds: Id[];
  dueAt: IsoDateTime | null;
  updatedAt: IsoDateTime;
}

// ------------------------------------------------------------------------ API shapes

export interface HealthResponse {
  status: 'ok';
  service: 'vesper-s-api';
  version: string;
  environment: string;
  timestamp: IsoDateTime;
}

export interface ApiErrorBody {
  statusCode: number;
  message: string;
  error?: string;
}

export interface Paginated<T> {
  items: T[];
  nextCursor: string | null;
}

/** Current public API version prefix, e.g. `/api/v1`. */
export const API_VERSION = '1';
export const API_PREFIX = 'api';
