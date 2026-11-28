import { AuthModule } from './auth/auth.module.js';
import { OrganisationsModule } from './organisations/organisations.module.js';
import { UsersModule } from './users/users.module.js';
import { PermissionsModule } from './permissions/permissions.module.js';
import { SubscriptionsModule } from './subscriptions/subscriptions.module.js';
import { ServiceRequestsModule } from './service-requests/service-requests.module.js';
import { WorkOrdersModule } from './work-orders/work-orders.module.js';
import { SchedulingModule } from './scheduling/scheduling.module.js';
import { TechniciansModule } from './technicians/technicians.module.js';
import { CustomersModule } from './customers/customers.module.js';
import { EquipmentModule } from './equipment/equipment.module.js';
import { InventoryModule } from './inventory/inventory.module.js';
import { WorkshopsModule } from './workshops/workshops.module.js';
import { QuotationsModule } from './quotations/quotations.module.js';
import { ServiceAgreementsModule } from './service-agreements/service-agreements.module.js';
import { InvoicesModule } from './invoices/invoices.module.js';
import { PaymentsModule } from './payments/payments.module.js';
import { ReportingModule } from './reporting/reporting.module.js';
import { NotificationsModule } from './notifications/notifications.module.js';
import { AuditLogsModule } from './audit-logs/audit-logs.module.js';

/** VESPER S business modules, registered by AppModule. */
export const BUSINESS_MODULES = [
  AuthModule,
  OrganisationsModule,
  UsersModule,
  PermissionsModule,
  SubscriptionsModule,
  ServiceRequestsModule,
  WorkOrdersModule,
  SchedulingModule,
  TechniciansModule,
  CustomersModule,
  EquipmentModule,
  InventoryModule,
  WorkshopsModule,
  QuotationsModule,
  ServiceAgreementsModule,
  InvoicesModule,
  PaymentsModule,
  ReportingModule,
  NotificationsModule,
  AuditLogsModule,
];
