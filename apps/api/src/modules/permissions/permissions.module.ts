import { Module } from '@nestjs/common';

/**
 * Role-based access control: organisation roles, permission checks and guards.
 *
 * Module boundary only. Controllers, services and persistence are added when this
 * capability is implemented — see docs/Architecture.md and docs/API-Contracts.md.
 */
@Module({})
export class PermissionsModule {}
