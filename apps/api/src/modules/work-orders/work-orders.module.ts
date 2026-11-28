import { Module } from '@nestjs/common';

/**
 * Work orders shared by the web app and mobile app: lifecycle, assignment, completion evidence.
 *
 * Module boundary only. Controllers, services and persistence are added when this
 * capability is implemented — see docs/Architecture.md and docs/API-Contracts.md.
 */
@Module({})
export class WorkOrdersModule {}
