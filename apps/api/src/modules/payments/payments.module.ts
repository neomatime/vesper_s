import { Module } from '@nestjs/common';

/**
 * Customer payment records against invoices (not VESPER S subscription billing).
 *
 * Module boundary only. Controllers, services and persistence are added when this
 * capability is implemented — see docs/Architecture.md and docs/API-Contracts.md.
 */
@Module({})
export class PaymentsModule {}
