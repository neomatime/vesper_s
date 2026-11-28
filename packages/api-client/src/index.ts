/**
 * Typed HTTP client for the VESPER S API, shared by the web and mobile applications.
 *
 * Authentication is not implemented yet: `getAccessToken` is the integration point where
 * each platform will supply its session token (secure cookie on web, secure storage on
 * mobile). Organisation scoping is carried by the authenticated session server-side.
 */
import {
  API_PREFIX,
  API_VERSION,
  type ApiErrorBody,
  type HealthResponse,
} from '@vesper-s/shared-types';

export interface ApiClientConfig {
  /** API origin, e.g. `http://localhost:4000`. */
  baseUrl: string;
  /** Returns the current access token, if the user is signed in. */
  getAccessToken?: () => string | null | undefined | Promise<string | null | undefined>;
  /** Injectable for tests and non-browser runtimes. Defaults to global `fetch`. */
  fetch?: typeof fetch;
}

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly body: ApiErrorBody | null,
  ) {
    super(body?.message ?? `Request failed with status ${status}`);
    this.name = 'ApiError';
  }
}

export interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
}

export function buildApiUrl(baseUrl: string, path: string): string {
  const origin = baseUrl.replace(/\/+$/, '');
  const route = path.replace(/^\/+/, '');
  return `${origin}/${API_PREFIX}/v${API_VERSION}/${route}`;
}

export function createApiClient(config: ApiClientConfig) {
  const doFetch = config.fetch ?? globalThis.fetch.bind(globalThis);

  async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
    const { body, headers, ...rest } = options;
    const token = await config.getAccessToken?.();
    const response = await doFetch(buildApiUrl(config.baseUrl, path), {
      ...rest,
      headers: {
        Accept: 'application/json',
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });

    if (!response.ok) {
      const errorBody = (await response.json().catch(() => null)) as ApiErrorBody | null;
      throw new ApiError(response.status, errorBody);
    }
    if (response.status === 204) return undefined as T;
    return (await response.json()) as T;
  }

  return {
    request,
    health: () => request<HealthResponse>('health'),
  };
}

export type ApiClient = ReturnType<typeof createApiClient>;
