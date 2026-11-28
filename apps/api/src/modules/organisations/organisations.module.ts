import { Module } from '@nestjs/common';

/**
 * Organisation (tenant) lifecycle, business details and onboarding state. Root of organisation-level data isolation.
 *
 * Module boundary only. Controllers, services and persistence are added when this
 * capability is implemented — see docs/Architecture.md and docs/API-Contracts.md.
 */
@Module({})
export class OrganisationsModule {}
