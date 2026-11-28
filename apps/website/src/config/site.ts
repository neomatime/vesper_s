/** Site-wide configuration for the VESPER S marketing website. */

const trimSlash = (value: string) => value.replace(/\/+$/, '');

export const siteConfig = {
  name: 'VESPER S',
  tagline: 'Mining Service Providers',
  url: trimSlash(process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'),
  /** The VESPER S web application (dashboard, onboarding). */
  webAppUrl: trimSlash(process.env.NEXT_PUBLIC_WEB_APP_URL ?? 'http://localhost:3001'),
  /** The VESPER S API. */
  apiUrl: trimSlash(process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000'),
  /**
   * Demo / sales enquiry address (from the approved demo-page design). The /demo form opens
   * the visitor's email app addressed here; override with NEXT_PUBLIC_SALES_EMAIL.
   */
  salesEmail: process.env.NEXT_PUBLIC_SALES_EMAIL || 'vesper@himark.co.za',
} as const;

export const mainNavigation = [
  { href: '/product', label: 'Product' },
  { href: '/pricing', label: 'Pricing' },
  { href: '/customers', label: 'Customers' },
  { href: '/resources', label: 'Resources' },
] as const;

export const routes = {
  home: '/',
  product: '/product',
  pricing: '/pricing',
  customers: '/customers',
  resources: '/resources',
  /** Sign in and account creation live in the web application. */
  signIn: `${siteConfig.webAppUrl}/sign-in`,
  signUp: `${siteConfig.webAppUrl}/sign-up`,
  demo: '/demo',
  terms: '/legal/terms',
  privacy: '/legal/privacy',
} as const;

/** Destination for every "Book a demo" / "Talk to sales" / "Contact sales" CTA. */
export const salesHref = routes.demo;
