import { CalendarDays, CreditCard, Mountain, ShieldCheck, Smartphone } from 'lucide-react';
import { PageContainer } from '@/components/layout/PageContainer';
import { ButtonLink } from '@/components/marketing/ButtonLink';
import { CTASection } from '@/components/marketing/CTASection';
import { FAQAccordion } from '@/components/marketing/FAQAccordion';
import { HeroSection } from '@/components/marketing/HeroSection';
import { PricingPlans } from '@/components/marketing/PricingPlans';
import { ProvisionalPricingNotice } from '@/components/marketing/ProvisionalPricingNotice';
import { CheckList, TrustStrip } from '@/components/marketing/TrustStrip';
import { pricingConfig } from '@/config/pricing';
import { routes, salesHref, siteConfig } from '@/config/site';
import { images } from '@/lib/images';
import { pageMetadata } from '@/lib/metadata';

export const metadata = pageMetadata({
  title: 'Pricing',
  description: `Simple pricing for mining service providers. Web platform and mobile app included on every plan. Start with a ${pricingConfig.trialDays}-day free trial — no credit card required.`,
  path: '/pricing',
});

const trial = pricingConfig.trialDays;

const faqs = [
  {
    question: 'Can I change my plan later?',
    answer:
      'Yes. You can move to a different plan as your team and operations change. Plan changes are managed by your organisation’s owner from Billing in the VESPER S web app.',
  },
  {
    question: 'Is the mobile app included in all plans?',
    answer:
      'Yes. Every plan includes the VESPER S web platform for your office team and the mobile app for technicians and field teams.',
  },
  {
    question: 'How does the free trial work?',
    answer: `Your ${trial}-day free trial belongs to your organisation and starts when you create it. Inviting technicians or colleagues does not restart it. No credit card is required to start — choose a plan before the trial ends to keep going.`,
  },
  {
    question: 'Do you offer support during the trial?',
    answer:
      'Yes. Our team can help you set up your organisation, add your customers and invite your technicians while you evaluate VESPER S.',
  },
];

export default function PricingPage() {
  return (
    <>
      <HeroSection
        title="Simple pricing for mining service providers."
        description="VESPER S helps service providers manage service requests, work orders, dispatch, field teams, equipment, quotations, service agreements, invoices, and customer operations."
        image={images.truckDiagonalRight}
        imagePosition="60% 50%"
        diagonal={false}
        footnote={
          <CheckList
            items={[
              'Web platform and mobile app included',
              `${trial}-day free trial. No credit card required.`,
            ]}
          />
        }
        className="lg:min-h-[440px]"
      />

      <PageContainer as="section" aria-labelledby="plans" className="pb-16 pt-4 lg:pt-0">
        <h2 id="plans" className="sr-only">
          Plans
        </h2>
        <PricingPlans />
        <ProvisionalPricingNotice className="mt-6 text-sm text-charcoal-500" />
      </PageContainer>

      <PageContainer
        as="section"
        aria-labelledby="included"
        className="border-y border-border py-8"
      >
        <h2 id="included" className="sr-only">
          Included with every plan
        </h2>
        <TrustStrip
          items={[
            { icon: Smartphone, label: 'Mobile app included' },
            { icon: CalendarDays, label: `${trial}-day free trial` },
            { icon: CreditCard, label: 'No credit card required' },
            { icon: ShieldCheck, label: 'Secure cloud platform' },
            { icon: Mountain, label: 'Designed for mining service providers' },
          ]}
        />
      </PageContainer>

      <PageContainer
        as="section"
        aria-labelledby="faq"
        className="grid gap-8 py-16 lg:grid-cols-[18rem_1fr] lg:gap-12"
      >
        <div className="lg:border-r lg:border-border lg:pr-10">
          <p className="eyebrow">FAQ</p>
          <h2 id="faq" className="mt-3 text-3xl leading-tight text-charcoal-900">
            Common questions about pricing.
          </h2>
        </div>
        <FAQAccordion items={faqs} />
      </PageContainer>

      <PageContainer
        as="section"
        id="talk-to-sales"
        aria-labelledby="sales"
        className="scroll-mt-28 pb-16"
      >
        <div className="flex flex-col gap-6 rounded-xl border border-border bg-mineral-50 p-8 md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl">
            <h2 id="sales" className="text-2xl text-charcoal-900">
              Enterprise plans and product demos
            </h2>
            <p className="mt-2 text-charcoal-600">
              {siteConfig.salesEmail
                ? 'Talk to our team about multi-site operations, custom integrations or a guided demo.'
                : `Our sales enquiry channel is being set up and will be available here soon. In the meantime, you can explore VESPER S yourself with a ${trial}-day free trial.`}
            </p>
          </div>
          {siteConfig.salesEmail ? (
            <ButtonLink href={salesHref} icon="arrow">
              Contact sales
            </ButtonLink>
          ) : (
            <ButtonLink href={routes.signUp} icon="arrow">
              Start free trial
            </ButtonLink>
          )}
        </div>
      </PageContainer>

      <CTASection
        title="Ready to run a smarter mining service business?"
        description={`Start your ${trial}-day free trial today. No credit card required.`}
        secondary={
          siteConfig.salesEmail ? (
            <ButtonLink href={salesHref} variant="outlineOnDark" size="lg" icon="arrow">
              Contact sales
            </ButtonLink>
          ) : null
        }
      />
    </>
  );
}
