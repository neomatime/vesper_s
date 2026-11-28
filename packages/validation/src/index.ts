/**
 * Validation schemas shared by the web app, mobile app and API (Zod — a Standard Schema
 * library, usable with NestJS `StandardSchemaValidationPipe`).
 */
import { z } from 'zod';
import {
  ORGANISATION_ROLES,
  WORK_ORDER_PRIORITIES,
  WORK_ORDER_STATUSES,
} from '@vesper-s/shared-types';

export const emailSchema = z.email({ message: 'Enter a valid email address.' }).trim();

/** Minimum password policy — to be confirmed in docs/Security-and-Access.md. */
export const passwordSchema = z
  .string()
  .min(12, 'Use at least 12 characters.')
  .max(128, 'Use at most 128 characters.');

export const signInSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Enter your password.'),
});
export type SignInInput = z.infer<typeof signInSchema>;

export const signUpSchema = z.object({
  fullName: z.string().trim().min(2, 'Enter your full name.').max(120),
  organisationName: z.string().trim().min(2, 'Enter your organisation name.').max(160),
  email: emailSchema,
  password: passwordSchema,
});
export type SignUpInput = z.infer<typeof signUpSchema>;

export const forgotPasswordSchema = z.object({ email: emailSchema });
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;

export const inviteTeamMemberSchema = z.object({
  email: emailSchema,
  role: z.enum(ORGANISATION_ROLES).exclude(['owner']),
});
export type InviteTeamMemberInput = z.infer<typeof inviteTeamMemberSchema>;

export const workOrderStatusSchema = z.enum(WORK_ORDER_STATUSES);
export const workOrderPrioritySchema = z.enum(WORK_ORDER_PRIORITIES);

export const healthResponseSchema = z.object({
  status: z.literal('ok'),
  service: z.literal('vesper-s-api'),
  version: z.string(),
  environment: z.string(),
  timestamp: z.string(),
});

export { z };
