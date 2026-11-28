import { describe, expect, it } from 'vitest';
import { validateEnv } from './env.js';

describe('validateEnv', () => {
  it('applies development defaults', () => {
    const env = validateEnv({});
    expect(env.API_PORT).toBe(4000);
    expect(env.NODE_ENV).toBe('development');
    expect(env.API_CORS_ORIGINS).toEqual(['http://localhost:3000', 'http://localhost:3001']);
  });

  it('parses provided values', () => {
    const env = validateEnv({
      API_PORT: '4100',
      API_CORS_ORIGINS: 'https://a.test, https://b.test',
    });
    expect(env.API_PORT).toBe(4100);
    expect(env.API_CORS_ORIGINS).toEqual(['https://a.test', 'https://b.test']);
  });

  it('fails fast on invalid configuration', () => {
    expect(() => validateEnv({ API_PORT: 'not-a-port' })).toThrow(/API_PORT/);
  });
});
