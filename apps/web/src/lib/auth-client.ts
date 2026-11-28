/**
 * Authentication boundary for the web app's sign-in and create-account pages.
 *
 * The VESPER S auth module (email/password, Google, Apple) is NOT implemented yet. Until it
 * is, `NEXT_PUBLIC_AUTH_ENABLED` stays unset and every call returns `not-configured` — no
 * credentials or personal details leave the browser, and no success is ever faked.
 *
 * When the API auth module ships (see docs/API-Contracts.md):
 *   1. Implement POST /api/v1/auth/sign-in and POST /api/v1/auth/sign-up (creates the
 *      organisation, its administrator and the organisation-level 30-day trial).
 *   2. Implement GET /api/v1/auth/{google|apple} using each provider's official OAuth/OIDC flow.
 *   3. Set NEXT_PUBLIC_AUTH_ENABLED=true (and the provider flags) and verify end to end.
 */
import { env } from './env';

export type AuthProvider = 'google' | 'apple';

export type AuthResult =
  | { ok: true; redirectTo: string }
  | { ok: false; reason: 'not-configured' | 'invalid' | 'network'; message: string };

const notConfigured = (what: string): AuthResult => ({
  ok: false,
  reason: 'not-configured',
  message: `${what} isn't available yet — the VESPER S account service is still being connected. Nothing was sent or stored.`,
});

async function post(path: string, body: unknown, success: string): Promise<AuthResult> {
  try {
    const response = await fetch(`${env.apiUrl}/api/v1/${path}`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(body),
    });
    if (response.ok) return { ok: true, redirectTo: success };
    const data = (await response.json().catch(() => null)) as { message?: string } | null;
    return { ok: false, reason: 'invalid', message: data?.message ?? 'We could not complete that request. Please try again.' };
  } catch {
    return { ok: false, reason: 'network', message: 'We could not reach VESPER S. Check your connection and try again.' };
  }
}

export async function signIn(input: { email: string; password: string }): Promise<AuthResult> {
  if (!env.auth.enabled) return notConfigured('Sign-in');
  return post('auth/sign-in', input, '/overview');
}

/**
 * Registers a new organisation and its administrator. The 30-day trial belongs to the
 * organisation and is started server-side; no payment details are collected here.
 */
export async function registerOrganisation(input: {
  fullName: string;
  organisationName: string;
  email: string;
  password: string;
  acceptTerms: true;
}): Promise<AuthResult> {
  if (!env.auth.enabled) return notConfigured('Account creation');
  return post('auth/sign-up', input, '/verify-email');
}

export async function requestPasswordReset(input: { email: string }): Promise<AuthResult> {
  if (!env.auth.enabled) return notConfigured('Password reset');
  return post('auth/forgot-password', input, '/sign-in');
}

/** Returns the provider's OAuth start URL, or a not-configured result. */
export function oauthStart(provider: AuthProvider): AuthResult {
  const label = provider === 'google' ? 'Google sign-in' : 'Sign in with Apple';
  if (!env.auth.enabled || !env.auth[provider]) return notConfigured(label);
  return { ok: true, redirectTo: `${env.apiUrl}/api/v1/auth/${provider}` };
}
