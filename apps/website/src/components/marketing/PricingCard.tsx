import { cx } from '@vesper-s/ui-web';
import { ArrowRight, Check } from 'lucide-react';
import Link from 'next/link';
import {
  annualTotal,
  effectiveMonthlyPrice,
  formatRand,
  type BillingInterval,
  type Plan,
} from '@/config/pricing';
import { routes, salesHref } from '@/config/site';
import { ButtonLink } from './ButtonLink';

function Price({
  plan,
  interval,
  size,
}: {
  plan: Plan;
  interval: BillingInterval;
  size: 'lg' | 'md';
}) {
  const monthly = effectiveMonthlyPrice(plan, interval);
  const big = size === 'lg' ? 'text-[2.1rem]' : 'text-[1.7rem]';
  if (monthly === null) {
    return <p className={cx(big, 'font-medium leading-none text-charcoal-900')}>Custom</p>;
  }
  // Keyed by interval so a billing switch re-mounts the price with a quick crossfade.
  return (
    <div key={interval} className="motion-fade-in">
      <p className="flex items-baseline gap-1.5">
        <span className={cx(big, 'font-medium leading-none text-charcoal-900')}>
          {formatRand(monthly)}
        </span>
        <span className="text-sm text-charcoal-600">/{size === 'lg' ? 'mo' : 'month'}</span>
      </p>
      {interval === 'annual' && size === 'lg' ? (
        <p className="mt-1.5 text-xs text-charcoal-500">
          Billed annually · {formatRand(annualTotal(plan)!)}/year
        </p>
      ) : null}
    </div>
  );
}

/** Full plan card used on the pricing page. */
export function PricingCard({ plan, interval }: { plan: Plan; interval: BillingInterval }) {
  const href = plan.cta.kind === 'sales' ? salesHref : routes.signUp;
  return (
    <article
      id={`plan-${plan.id}`}
      aria-labelledby={`plan-${plan.id}-name`}
      className={cx(
        'relative flex scroll-mt-28 flex-col rounded-lg border bg-surface p-6 shadow-card',
        'transition-[box-shadow,translate] duration-[var(--dur-standard)] ease-[var(--ease-out)] hover:-translate-y-0.5 hover:shadow-floating',
        plan.highlighted
          ? 'border-brand-600 bg-accent-surface/40 ring-1 ring-brand-600'
          : 'border-border',
      )}
    >
      {plan.highlighted ? (
        <span className="absolute -top-3 right-6 rounded-[4px] bg-brand-700 px-2.5 py-1 text-[0.7rem] font-semibold uppercase tracking-wide text-mineral-0">
          Most popular
        </span>
      ) : null}
      <h3 id={`plan-${plan.id}-name`} className="text-xl font-semibold text-charcoal-900">
        {plan.name}
      </h3>
      <p className="mt-1 text-sm text-charcoal-600">{plan.audience}</p>
      <div className="mt-5 min-h-[3.75rem] border-b border-border pb-5">
        <Price plan={plan} interval={interval} size="lg" />
      </div>
      <ul className="mt-5 flex flex-1 flex-col gap-2.5 text-sm text-charcoal-800">
        {plan.features.map((feature) => (
          <li key={feature} className="flex gap-2.5">
            <Check aria-hidden size={18} className="mt-px shrink-0 text-brand-700" />
            {feature}
          </li>
        ))}
      </ul>
      <ButtonLink
        href={href}
        variant={plan.highlighted ? 'primary' : 'secondary'}
        icon="arrow"
        className={cx('mt-7 w-full', !plan.highlighted && 'border-brand-700/60 text-brand-800')}
      >
        {plan.cta.label}
        <span className="sr-only"> — {plan.name} plan</span>
      </ButtonLink>
    </article>
  );
}

/** Compact plan card for the homepage pricing preview. */
export function PricingPreviewCard({ plan }: { plan: Plan }) {
  return (
    <article
      className={cx(
        'group relative flex items-end justify-between gap-4 rounded-lg border bg-surface p-6 shadow-card',
        'transition-[box-shadow,translate] duration-[var(--dur-standard)] ease-[var(--ease-out)] hover:-translate-y-0.5 hover:shadow-floating',
        plan.highlighted ? 'border-brand-600 ring-1 ring-brand-600' : 'border-border',
      )}
    >
      {plan.highlighted ? (
        <span className="absolute -top-3 right-5 rounded-[4px] bg-brand-700 px-2.5 py-1 text-[0.7rem] font-semibold uppercase tracking-wide text-mineral-0">
          Most popular
        </span>
      ) : null}
      <div>
        <h3 className="text-lg font-medium text-charcoal-900">
          <Link href={`${routes.pricing}#plan-${plan.id}`} className="after:absolute after:inset-0">
            {plan.name}
          </Link>
        </h3>
        <p className="mb-4 mt-0.5 text-sm text-charcoal-600">{plan.shortAudience}</p>
        <Price plan={plan} interval="monthly" size="md" />
      </div>
      <ArrowRight
        aria-hidden
        className="shrink-0 text-brand-700 transition-transform duration-[var(--dur-standard)] ease-[var(--ease-out)] group-hover:translate-x-0.5"
        size={22}
        strokeWidth={1.5}
      />
    </article>
  );
}
