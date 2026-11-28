import { createApiClient } from '@vesper-s/api-client';

/** API origin; set EXPO_PUBLIC_API_URL (use your LAN IP on a physical device). */
export const apiBaseUrl = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:4000';

/**
 * Shared API client for the mobile app. The access token will come from secure storage
 * (see src/storage) once authentication is implemented.
 */
export const api = createApiClient({ baseUrl: apiBaseUrl });
