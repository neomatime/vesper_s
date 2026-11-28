import { Module } from '@nestjs/common';

/**
 * Append-only audit trail of security-relevant and business actions.
 *
 * Module boundary only. Controllers, services and persistence are added when this
 * capability is implemented — see docs/Architecture.md and docs/API-Contracts.md.
 */
@Module({})
export class AuditLogsModule {}
