'use client';

import { cx } from '@vesper-s/ui-web';
import { Tag } from 'lucide-react';
import { useState } from 'react';
import { annualDiscountLabel, pricingConfig, type BillingInterval } from '@/config/pricing';
import { PricingCard } from './PricingCard';

/** Monthly/annual toggle and the four plan cards. */
export function PricingPlans() {
  const [interval, setInterval] = useState<BillingInterval>('monthly');
  const options: Array<{ value: BillingInterval; label: string }> = [
    { value: 'monthly', label: 'Monthly' },
    { value: 'annual', label: 'Annual' },
  ];

  return (
    <div>
      <div className="flex flex-wrap items-center gap-4">
        <div
          role="radiogroup"
          aria-label="Billing interval"
          className="inline-flex rounded-md border border-border bg-surface p-1 shadow-card"
        >
          {options.map((option) => (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={interval === option.value}
              onClick={() => setInterval(option.value)}
              className={cx(
                'h-10 min-w-26 rounded-[4px] px-6 text-sm font-medium transition-colors',
                interval === option.value
                  ? 'bg-brand-700 text-mineral-0'
                  : 'text-charcoal-800 hover:bg-mineral-100',
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
        <p className="inline-flex items-center gap-2 rounded-md bg-accent-surface px-3 py-2 text-sm font-medium text-brand-800">
          <Tag aria-hidden size={16} />
          {annualDiscountLabel}
        </p>
      </div>

      <p className="sr-only" aria-live="polite">
        Showing {interval} prices.
      </p>

      <div className="mt-10 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
        {pricingConfig.plans.map((plan) => (
          <PricingCard key={plan.id} plan={plan} interval={interval} />
        ))}
      </div>
    </div>
  );
}
