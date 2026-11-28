/** Public runtime configuration for the web application. */
const trimSlash = (value: string) => value.replace(/\/+$/, '');

export const env = {
  apiUrl: trimSlash(process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000'),
  websiteUrl: trimSlash(process.env.NEXT_PUBLIC_WEBSITE_URL ?? 'http://localhost:3000'),
  isDevelopment: process.env.NODE_ENV !== 'production',
  /** Leave unset until the API auth module is implemented and verified end to end. */
  auth: {
    enabled: process.env.NEXT_PUBLIC_AUTH_ENABLED === 'true',
    google: process.env.NEXT_PUBLIC_AUTH_GOOGLE_ENABLED === 'true',
    apple: process.env.NEXT_PUBLIC_AUTH_APPLE_ENABLED === 'true',
  },
} as const;
