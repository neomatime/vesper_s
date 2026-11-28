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
   * Sales / demo enquiries. No enquiry mechanism exists yet. When an address is configured
   * the "Book a demo" and "Talk to sales" CTAs open it; otherwise they link to the
   * sales-enquiry note on the pricing page.
   */
  salesEmail: process.env.NEXT_PUBLIC_SALES_EMAIL ?? '',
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
  signIn: '/sign-in',
  signUp: '/sign-up',
  terms: '/legal/terms',
  privacy: '/legal/privacy',
} as const;

/** Destination for "Book a demo" / "Talk to sales". */
export const salesHref = siteConfig.salesEmail
  ? `mailto:${siteConfig.salesEmail}`
  : `${routes.pricing}#talk-to-sales`;
