import type { Metadata } from 'next';
import Link from 'next/link';
import { Notice } from '@/components/ui/notice';

export const metadata: Metadata = { title: 'Verify your email' };

export default function VerifyEmailPage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-4xl text-text">Check your inbox</h1>
      <p className="text-text-muted">
        We sent a verification link to your work email. Open it to activate your organisation and
        continue to setup.
      </p>
      <Notice>Email verification is not connected yet — this page is a scaffold.</Notice>
      <Link href="/organisation" className="text-sm text-brand-700 hover:underline">
        Continue to organisation setup
      </Link>
    </div>
  );
}
