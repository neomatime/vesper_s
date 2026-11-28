/**
 * THE single source of VESPER S plan pricing for the website.
 *
 * ⚠ PROVISIONAL — NOT APPROVED FOR PUBLIC RELEASE.
 * The approved designs contain two conflicting price sets:
 *   - homepage design:  R349 / R999 / R2,499 / Custom
 *   - pricing design:   R1,499 / R3,999 / R7,999 / Custom
 * They have not been reconciled. This preview uses the accessible direction
 * (R349 / R999 / R2,499) pending business approval. User limits and plan features are also
 * provisional. Before launch: confirm prices, VAT treatment, limits and features, then set
 * `status` to 'approved' (which removes the on-page provisional notice).
 *
 * Long term these values should come from the billing provider's configuration.
 */

export type PlanId = 'starter' | 'team' | 'business' | 'enterprise';
export type BillingInterval = 'monthly' | 'annual';

export interface Plan {
  id: PlanId;
  name: string;
  audience: string;
  /** Shorter audience line used on the homepage preview cards. */
  shortAudience: string;
  /** Monthly price in whole rand, excluding any annual discount. `null` = custom pricing. */
  monthlyPrice: number | null;
  highlighted?: boolean;
  features: string[];
  cta: { label: string; kind: 'trial' | 'sales' };
}

export const pricingConfig = {
  status: 'provisional' as 'provisional' | 'approved',
  currency: 'ZAR',
  currencySymbol: 'R',
  /** Proposed annual-billing discount. */
  annualDiscount: 0.1,
  trialDays: 30,
  plans: [
    {
      id: 'starter',
      name: 'Starter',
      audience: 'For smaller service teams',
      shortAudience: 'For solo operators',
      monthlyPrice: 349,
      features: [
        'Up to 10 users',
        'Service requests & work orders',
        'Quotations & invoicing',
        'Basic reporting',
        'Mobile app access (field teams)',
        'Standard support (email, business hours)',
      ],
      cta: { label: 'Start free trial', kind: 'trial' },
    },
    {
      id: 'team',
      name: 'Team',
      audience: 'For growing field operations',
      shortAudience: 'For small teams',
      monthlyPrice: 999,
      features: [
        'Up to 25 users',
        'Everything in Starter, plus:',
        'SLA tracking & response-time management',
        'Equipment & maintenance records',
        'Inventory & spares management',
        'Priority support (email & chat)',
      ],
      cta: { label: 'Start free trial', kind: 'trial' },
    },
    {
      id: 'business',
      name: 'Business',
      audience: 'For established service businesses',
      shortAudience: 'For growing operations',
      monthlyPrice: 2499,
      highlighted: true,
      features: [
        'Up to 100 users',
        'Everything in Team, plus:',
        'Advanced reporting & performance insights',
        'Service agreements & contract management',
        'Integrations (planned)',
        'Dedicated success support',
      ],
      cta: { label: 'Start free trial', kind: 'trial' },
    },
    {
      id: 'enterprise',
      name: 'Enterprise',
      audience: 'For larger multi-site providers',
      shortAudience: 'For larger organisations',
      monthlyPrice: null,
      features: [
        'Unlimited users and teams',
        'Everything in Business, plus:',
        'Multi-site / multi-entity operations',
        'Custom integrations and workflows',
        'Advanced security & compliance',
        'Dedicated account manager',
      ],
      cta: { label: 'Talk to sales', kind: 'sales' },
    },
  ] satisfies Plan[] as Plan[],
};

/** Effective monthly price for the interval (annual applies the discount), rounded to whole rand. */
export function effectiveMonthlyPrice(plan: Plan, interval: BillingInterval): number | null {
  if (plan.monthlyPrice === null) return null;
  return interval === 'annual'
    ? Math.round(plan.monthlyPrice * (1 - pricingConfig.annualDiscount))
    : plan.monthlyPrice;
}

/** Total billed per year on annual billing. */
export function annualTotal(plan: Plan): number | null {
  if (plan.monthlyPrice === null) return null;
  return Math.round(plan.monthlyPrice * 12 * (1 - pricingConfig.annualDiscount));
}

export function formatRand(amount: number): string {
  return `${pricingConfig.currencySymbol}${amount.toLocaleString('en-US')}`;
}

export const annualDiscountLabel = `Save ${Math.round(pricingConfig.annualDiscount * 100)}% annually`;
