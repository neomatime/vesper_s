import type { Metadata, Viewport } from 'next';
import { Figtree } from 'next/font/google';
import type { ReactNode } from 'react';
import { MotionController } from '@/components/motion/MotionController';
import { siteConfig } from '@/config/site';
import './globals.css';

const figtree = Figtree({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  variable: '--font-figtree',
  display: 'swap',
});

const description =
  'VESPER S helps mining service providers manage jobs, teams, equipment and customers — from the workshop to the mine site. Start a 30-day free trial.';

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: 'VESPER S — Mining service management software',
    template: '%s · VESPER S',
  },
  description,
  applicationName: 'VESPER S',
  openGraph: {
    type: 'website',
    siteName: 'VESPER S',
    locale: 'en_ZA',
    title: 'VESPER S — Mining service management software',
    description,
    images: [{ url: '/images/og-default.jpg', width: 1200, height: 630, alt: 'VESPER S' }],
  },
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = {
  themeColor: '#0C6235',
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html
      lang="en-ZA"
      className={`${figtree.variable} antialiased`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        {/* Flags JS support before first paint so scroll reveals never hide content without JS. */}
        <script
          dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }}
        />
      </head>
      <body className="min-h-screen bg-surface font-sans text-text">
        <MotionController />
        {children}
      </body>
    </html>
  );
}
