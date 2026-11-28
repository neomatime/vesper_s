/** Public runtime configuration for the web application. */
export const env = {
  apiUrl: process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000',
  websiteUrl: process.env.NEXT_PUBLIC_WEBSITE_URL ?? 'http://localhost:3000',
  isDevelopment: process.env.NODE_ENV !== 'production',
} as const;
