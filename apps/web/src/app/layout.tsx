import type { Metadata } from 'next';
import { Figtree } from 'next/font/google';
import type { ReactNode } from 'react';
import { THEME_SCRIPT } from '@/components/shell/theme-toggle';
import './globals.css';

const figtree = Figtree({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  variable: '--font-figtree',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'VESPER S',
    template: '%s · VESPER S',
  },
  description:
    'VESPER S — mining service management for owners, administrators and operations managers.',
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    // The theme script sets the `dark` class before paint, so React must not warn about it.
    <html lang="en-ZA" className={`${figtree.variable} antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="min-h-screen text-text [font-family:var(--font-figtree),var(--font-sans)]">
        {children}
      </body>
    </html>
  );
}
