import { describe, expect, it } from 'vitest';
import { inviteTeamMemberSchema, signInSchema, signUpSchema } from './index.js';

describe('validation schemas', () => {
  it('accepts a valid sign-up', () => {
    const result = signUpSchema.safeParse({
      fullName: 'Lerato Dlamini',
      organisationName: 'Example Mining Services',
      email: 'lerato@example.com',
      password: 'a-long-enough-password',
    });
    expect(result.success).toBe(true);
  });

  it('rejects a short password and malformed email', () => {
    const result = signUpSchema.safeParse({
      fullName: 'Lerato Dlamini',
      organisationName: 'Example Mining Services',
      email: 'not-an-email',
      password: 'short',
    });
    expect(result.success).toBe(false);
    expect(result.error?.issues.map((issue) => issue.path[0])).toEqual(['email', 'password']);
  });

  it('requires a password on sign-in', () => {
    expect(signInSchema.safeParse({ email: 'a@example.com', password: '' }).success).toBe(false);
  });

  it('does not allow inviting a second owner', () => {
    expect(
      inviteTeamMemberSchema.safeParse({ email: 'a@example.com', role: 'owner' }).success,
    ).toBe(false);
    expect(
      inviteTeamMemberSchema.safeParse({ email: 'a@example.com', role: 'technician' }).success,
    ).toBe(true);
  });
});
