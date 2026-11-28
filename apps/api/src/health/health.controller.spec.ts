import { ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import { describe, expect, it } from 'vitest';
import { HealthController } from './health.controller.js';

describe('HealthController', () => {
  it('reports ok with service metadata', async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [{ provide: ConfigService, useValue: { get: () => 'test' } }],
    }).compile();

    const result = moduleRef.get(HealthController).check();
    expect(result).toMatchObject({ status: 'ok', service: 'vesper-s-api', environment: 'test' });
    expect(Number.isNaN(Date.parse(result.timestamp))).toBe(false);
  });
});
