import { Module } from '@nestjs/common';

/**
 * Plans, the 30-day organisation-level free trial, billing-provider subscription state. Prices come from billing configuration, never code.
 *
 * Module boundary only. Controllers, services and persistence are added when this
 * capability is implemented — see docs/Architecture.md and docs/API-Contracts.md.
 */
@Module({})
export class SubscriptionsModule {}
