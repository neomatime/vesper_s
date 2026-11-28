import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  transpilePackages: [
    '@vesper-s/ui-web',
    '@vesper-s/design-tokens',
    '@vesper-s/shared-types',
    '@vesper-s/api-client',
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
