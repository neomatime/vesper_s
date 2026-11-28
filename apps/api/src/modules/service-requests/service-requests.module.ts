import { Module } from '@nestjs/common';

/**
 * Incoming customer service requests and triage into work orders.
 *
 * Module boundary only. Controllers, services and persistence are added when this
 * capability is implemented — see docs/Architecture.md and docs/API-Contracts.md.
 */
@Module({})
export class ServiceRequestsModule {}
