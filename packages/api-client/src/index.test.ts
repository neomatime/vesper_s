import { describe, expect, it, vi } from 'vitest';
import { ApiError, buildApiUrl, createApiClient } from './index.js';

const jsonResponse = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });

describe('api-client', () => {
  it('builds versioned URLs', () => {
    expect(buildApiUrl('http://localhost:4000/', '/health')).toBe(
      'http://localhost:4000/api/v1/health',
    );
  });

  it('calls the health endpoint and attaches the access token', async () => {
    const fetchMock = vi.fn(async () => jsonResponse(200, { status: 'ok' }));
    const client = createApiClient({
      baseUrl: 'http://localhost:4000',
      getAccessToken: () => 'token-123',
      fetch: fetchMock as unknown as typeof fetch,
    });

    await expect(client.health()).resolves.toEqual({ status: 'ok' });
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('http://localhost:4000/api/v1/health');
    expect((init.headers as Record<string, string>).Authorization).toBe('Bearer token-123');
  });

  it('throws ApiError with the server message on failure', async () => {
    const client = createApiClient({
      baseUrl: 'http://localhost:4000',
      fetch: (async () =>
        jsonResponse(403, { statusCode: 403, message: 'Forbidden' })) as unknown as typeof fetch,
    });

    await expect(client.request('work-orders')).rejects.toMatchObject({
      name: 'ApiError',
      status: 403,
      message: 'Forbidden',
    });
    await expect(client.request('work-orders')).rejects.toBeInstanceOf(ApiError);
  });
});
