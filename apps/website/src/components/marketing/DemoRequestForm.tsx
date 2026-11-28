'use client';

import { emailSchema } from '@vesper-s/validation';
import { ArrowRight, CalendarDays, Mail } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { siteConfig } from '@/config/site';
import { FormStatus } from '../auth/FormField';
import { buttonClasses } from './ButtonLink';

/**
 * Demo request. There is no enquiry backend yet, so a valid request opens the visitor's
 * email app with a pre-addressed message to the VESPER S team; nothing is stored and no
 * false "submitted" confirmation is shown. Replace `submit` with an API call once an
 * enquiry endpoint exists.
 */
export function DemoRequestForm() {
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice(null);
    const value = new FormData(event.currentTarget).get('email');
    const parsed = emailSchema.safeParse(value);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Enter a valid email address.');
      return;
    }
    setError(null);
    const subject = 'VESPER S demo request';
    const body = `Hello VESPER S team,\n\nI'd like a personalised demo of VESPER S.\n\nWork email: ${parsed.data}\nCompany:\nPhone:\n\nThank you.`;
    window.location.href = `mailto:${siteConfig.salesEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setNotice(
      `Your email app should now open with a request addressed to ${siteConfig.salesEmail}. Send that email to complete your request.`,
    );
  }

  return (
    <div>
      <form noValidate onSubmit={submit} className="flex flex-col gap-6">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="demo-email" className="sr-only">
            Work email address
          </label>
          <input
            id="demo-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="Work email address"
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? 'demo-email-error' : undefined}
            className="h-16 w-full rounded-md border border-charcoal-300 bg-surface px-6 text-lg text-charcoal-900 placeholder:text-charcoal-500 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20"
          />
          {error ? (
            <p id="demo-email-error" className="motion-fade-in text-sm text-danger">
              {error}
            </p>
          ) : null}
        </div>
        <button
          type="submit"
          className={buttonClasses('primary', 'lg', 'h-[4.25rem] w-full text-lg')}
        >
          Request a demo
          <ArrowRight aria-hidden size={20} strokeWidth={1.75} />
        </button>
      </form>

      <div className="mt-5">
        <FormStatus message={notice} tone="info" />
      </div>

      <ul className="mt-6 flex flex-col gap-4 text-charcoal-800 sm:flex-row sm:items-center sm:divide-x sm:divide-border">
        <li className="flex items-center gap-3 sm:pr-6">
          <Mail aria-hidden size={28} strokeWidth={1.4} className="shrink-0 text-brand-700" />
          <a
            href={`mailto:${siteConfig.salesEmail}`}
            className="font-semibold hover:text-brand-700"
          >
            {siteConfig.salesEmail}
          </a>
        </li>
        <li className="flex items-center gap-3 sm:pl-6">
          <CalendarDays
            aria-hidden
            size={28}
            strokeWidth={1.4}
            className="shrink-0 text-brand-700"
          />
          <span className="text-sm">We&apos;ll respond within 1 business day.</span>
        </li>
      </ul>
    </div>
  );
}
