import { Button } from '@vesper-s/ui-web';
import type { ReactNode } from 'react';
import { Notice } from '../ui/notice';

/**
 * Presentational authentication form. Submission is disabled until the auth module
 * (email/password, Google, Apple) is implemented — no credentials are sent anywhere.
 */
export function AuthForm({
  title,
  description,
  submitLabel,
  socialProviders = false,
  children,
  footer,
}: {
  title: string;
  description?: ReactNode;
  submitLabel: string;
  socialProviders?: boolean;
  children?: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-4xl text-text">{title}</h1>
        {description ? <p className="mt-2 text-text-muted">{description}</p> : null}
      </div>
      {socialProviders ? (
        <div className="grid gap-2 sm:grid-cols-2">
          <Button variant="secondary" disabled>
            Continue with Google
          </Button>
          <Button variant="secondary" disabled>
            Continue with Apple
          </Button>
        </div>
      ) : null}
      <form className="flex flex-col gap-4" aria-describedby="auth-status">
        {children}
        <Button type="submit" disabled>
          {submitLabel}
        </Button>
      </form>
      <div id="auth-status">
        <Notice>Authentication is not connected yet — this form is a scaffold.</Notice>
      </div>
      {footer ? <div className="text-sm text-text-muted">{footer}</div> : null}
    </div>
  );
}
