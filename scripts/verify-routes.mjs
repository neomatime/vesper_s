#!/usr/bin/env node
// Smoke-checks a running local stack: website (3000), web app (3001) and API (4000).
// Start the apps first (`pnpm dev`, or `pnpm build` then each app's `start`), then run
// `pnpm verify:routes`. Override origins with WEBSITE_URL, WEB_URL and API_URL.

const website = process.env.WEBSITE_URL ?? 'http://localhost:3000';
const web = process.env.WEB_URL ?? 'http://localhost:3001';
const api = process.env.API_URL ?? 'http://localhost:4000';

const websiteRoutes = [
  '/',
  '/product',
  '/pricing',
  '/customers',
  '/resources',
  '/demo',
  '/legal/terms',
  '/legal/privacy',
];
const webRoutes = [
  '/sign-in',
  '/sign-up',
  '/forgot-password',
  '/verify-email',
  '/organisation',
  '/business-details',
  '/invite-team',
  '/getting-started',
  '/overview',
  '/service-requests',
  '/work-orders',
  '/dispatch-scheduling',
  '/field-teams',
  '/equipment-repairs',
  '/quotations',
  '/service-agreements',
  '/invoices-payments',
  '/customers',
  '/technicians',
  '/inventory-spare-parts',
  '/workshops',
  '/service-providers',
  '/performance',
  '/slas-compliance',
  '/reports',
  '/my-profile',
  '/settings',
  '/activity-history',
  '/billing',
];

const checks = [
  ...websiteRoutes.map((path) => ({ url: website + path, expect: 200 })),
  ...webRoutes.map((path) => ({ url: web + path, expect: 200 })),
  { url: `${web}/`, expect: 307, redirect: 'manual' },
  // Sign in and account creation live in the web app; the website redirects old links there.
  ...['/sign-in', '/sign-up'].map((path) => ({
    url: website + path,
    expect: 307,
    redirect: 'manual',
    location: web + path,
  })),
  { url: `${api}/api/v1/health`, expect: 200, json: (body) => body.status === 'ok' },
];

let failures = 0;
for (const check of checks) {
  try {
    const response = await fetch(check.url, { redirect: check.redirect ?? 'follow' });
    let ok = response.status === check.expect;
    if (ok && check.json) ok = check.json(await response.json());
    if (ok && check.location) ok = response.headers.get('location') === check.location;
    if (!ok) failures += 1;
    console.log(`${ok ? 'PASS' : 'FAIL'}  ${response.status}  ${check.url}`);
  } catch (error) {
    failures += 1;
    console.log(`FAIL  ---  ${check.url}  (${error.cause?.code ?? error.message})`);
  }
}

console.log(`\n${checks.length - failures}/${checks.length} checks passed`);
process.exit(failures === 0 ? 0 : 1);
