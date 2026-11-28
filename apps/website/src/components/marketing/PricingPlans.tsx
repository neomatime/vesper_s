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
          className="relative grid grid-cols-2 rounded-md border border-border bg-surface p-1 shadow-card"
          onKeyDown={(event) => {
            if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) {
              event.preventDefault();
              const next = interval === 'monthly' ? 'annual' : 'monthly';
              setInterval(next);
              event.currentTarget
                .querySelector<HTMLButtonElement>(`[data-value="${next}"]`)
                ?.focus();
            }
          }}
        >
          {/* Sliding selection pill. */}
          <span
            aria-hidden
            className={cx(
              'absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-[4px] bg-brand-700 shadow-subtle',
              'transition-transform duration-[var(--dur-standard)] ease-[var(--ease-out)]',
              interval === 'annual' && 'translate-x-full',
            )}
          />
          {options.map((option) => (
            <button
              key={option.value}
              type="button"
              role="radio"
              data-value={option.value}
              aria-checked={interval === option.value}
              tabIndex={interval === option.value ? 0 : -1}
              onClick={() => setInterval(option.value)}
              className={cx(
                'relative z-10 h-10 min-w-26 rounded-[4px] px-6 text-sm font-medium',
                'transition-colors duration-[var(--dur-standard)] ease-[var(--ease-out)]',
                interval === option.value
                  ? 'text-mineral-0'
                  : 'text-charcoal-800 hover:text-brand-700',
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

      <div data-reveal-stagger className="mt-10 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
        {pricingConfig.plans.map((plan) => (
          <PricingCard key={plan.id} plan={plan} interval={interval} />
        ))}
      </div>
    </div>
  );
}
