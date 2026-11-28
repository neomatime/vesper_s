import { Controller, Get, Inject } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { HealthResponse } from '@vesper-s/shared-types';
import { API_RELEASE, type Env } from '../config/env.js';

/** Liveness check: `GET /api/v1/health`. Does not touch the database yet. */
@Controller('health')
export class HealthController {
  constructor(@Inject(ConfigService) private readonly config: ConfigService<Env, true>) {}

  @Get()
  check(): HealthResponse {
    return {
      status: 'ok',
      service: 'vesper-s-api',
      version: API_RELEASE,
      environment: this.config.get('NODE_ENV', { infer: true }),
      timestamp: new Date().toISOString(),
    };
  }
}
