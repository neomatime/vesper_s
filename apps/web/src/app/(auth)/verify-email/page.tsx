import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = { title: 'Verify your email' };

export default function VerifyEmailPage() {
  return (
    <div className="flex flex-col gap-5 text-center">
      <p className="text-[0.95rem] leading-relaxed text-charcoal-700">
        We send a verification link to your work email when you create an account. Open it to
        activate your organisation and continue to setup.
      </p>
      <p className="rounded-md border border-border bg-mineral-50 px-4 py-3 text-sm text-charcoal-700">
        Email verification isn’t connected yet, so no email has been sent.
      </p>
      <p className="text-[0.95rem] text-charcoal-700">
        <Link href="/sign-in" className="font-medium text-brand-700 hover:underline">
          Back to sign in
        </Link>
      </p>
    </div>
  );
}
