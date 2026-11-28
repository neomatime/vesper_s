import { pricingConfig } from '@/config/pricing';

/**
 * Visible while prices are provisional (see src/config/pricing.ts). Setting
 * `pricingConfig.status = 'approved'` removes it everywhere.
 */
export function ProvisionalPricingNotice({ className }: { className?: string }) {
  if (pricingConfig.status !== 'provisional') return null;
  return (
    <p className={className ?? 'text-xs text-charcoal-500'}>
      Preview pricing in ZAR, subject to confirmation before launch.
    </p>
  );
}
