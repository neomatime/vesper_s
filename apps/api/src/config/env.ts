import { z } from 'zod';

/** API release label reported by the health endpoint. */
export const API_RELEASE = '0.1.0';

const csv = (value: string) =>
  value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

/**
 * Environment contract for the API. Validated once at start-up so misconfiguration fails
 * fast. Secrets for auth, database and billing are added here as each integration lands.
 */
export const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  API_PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  API_CORS_ORIGINS: z
    .string()
    .default('http://localhost:3000,http://localhost:3001')
    .transform(csv),
  /** PostgreSQL connection string. Optional until database integration is implemented. */
  DATABASE_URL: z.string().optional(),
});

export type Env = z.infer<typeof envSchema>;

export function validateEnv(config: Record<string, unknown>): Env {
  const result = envSchema.safeParse(config);
  if (!result.success) {
    const details = result.error.issues
      .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid API environment configuration — ${details}`);
  }
  return result.data;
}
