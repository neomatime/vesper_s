import { redirect } from 'next/navigation';

/**
 * Entry point. Until sessions exist every visitor is sent to sign-in; once auth is
 * implemented, signed-in members will be routed to /overview (or onboarding if incomplete).
 */
export default function RootPage() {
  redirect('/sign-in');
}
