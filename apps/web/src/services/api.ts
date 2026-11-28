import { createApiClient } from '@vesper-s/api-client';
import { env } from '@/lib/env';

/**
 * Shared API client for the web application. Session tokens will be supplied through
 * `getAccessToken` once authentication is implemented.
 */
export const api = createApiClient({ baseUrl: env.apiUrl });
