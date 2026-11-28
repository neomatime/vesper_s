import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import type { ReactNode } from 'react';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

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
    <html lang="en-ZA" className={`${inter.variable} antialiased`}>
      <body className="min-h-screen bg-background text-text [font-family:var(--font-inter),var(--font-sans)]">
        {children}
      </body>
    </html>
  );
}
