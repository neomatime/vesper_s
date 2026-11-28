import type { NextConfig } from 'next';

const webAppUrl = (process.env.NEXT_PUBLIC_WEB_APP_URL ?? 'http://localhost:3001').replace(/\/+$/, '');

const nextConfig: NextConfig = {
  cacheComponents: true,
  /** Sign in and account creation moved to the web app; keep old links and bookmarks working. */
  async redirects() {
    return [
      { source: '/sign-in', destination: `${webAppUrl}/sign-in`, permanent: false },
      { source: '/sign-up', destination: `${webAppUrl}/sign-up`, permanent: false },
    ];
  },
  partialPrefetching: true,
  transpilePackages: [
    '@vesper-s/ui-web',
    '@vesper-s/design-tokens',
    '@vesper-s/shared-types',
    '@vesper-s/validation',
  ],
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
};

export default nextConfig;
