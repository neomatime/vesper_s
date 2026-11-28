import { CalendarCheck, FileText, UsersRound, Wrench } from 'lucide-react';
import { DiagonalImage } from '@/components/marketing/DiagonalImage';
import { PageContainer } from '@/components/layout/PageContainer';
import { ButtonLink } from '@/components/marketing/ButtonLink';
import { CTASection } from '@/components/marketing/CTASection';
import { FeatureCard } from '@/components/marketing/FeatureCard';
import { HeroSection } from '@/components/marketing/HeroSection';
import { PricingPreviewCard } from '@/components/marketing/PricingCard';
import { ProductMockup } from '@/components/marketing/ProductMockup';
import { ProvisionalPricingNotice } from '@/components/marketing/ProvisionalPricingNotice';
import { SectionHeading } from '@/components/marketing/SectionHeading';
import { CheckList } from '@/components/marketing/TrustStrip';
import { pricingConfig } from '@/config/pricing';
import { routes } from '@/config/site';
import { images } from '@/lib/images';
import { pageMetadata } from '@/lib/metadata';

export const metadata = pageMetadata({
  title: 'VESPER S — Run a more efficient mining service business',
  description:
    'Manage jobs, teams, equipment and customers — from the workshop to the mine site. Web and mobile software for mining service providers. Start a 30-day free trial.',
  path: '/',
  absoluteTitle: true,
});

const benefits = [
  {
    icon: CalendarCheck,
    title: 'Manage Work',
    description: 'Service requests, work orders and scheduling.',
  },
  {
    icon: UsersRound,
    title: 'Coordinate Teams',
    description: 'Assign jobs and track field progress.',
  },
  {
    icon: Wrench,
    title: 'Maintain Equipment',
    description: 'Repairs, servicing and maintenance history.',
  },
  {
    icon: FileText,
    title: 'Quote & Invoice',
    description: 'Create quotes, manage costs and get paid faster.',
  },
];

export default function HomePage() {
  return (
    <>
      <HeroSection
        title="Run a more efficient mining service business."
        description="Manage jobs, teams, equipment and customers — from the workshop to the mine site."
        image={images.heroWorkerTruck}
        imagePosition="70% 30%"
        actions={
          <>
            <ButtonLink href={routes.signUp} size="lg" icon="arrow">
              Start your {pricingConfig.trialDays}-day free trial
            </ButtonLink>
            <ButtonLink href={routes.product} size="lg" variant="secondary" icon="arrow">
              Product overview
            </ButtonLink>
          </>
        }
        footnote={
          <CheckList items={['No credit card required', 'Full access', 'Set up in minutes']} />
        }
        aside={<ProductMockup priority />}
        asideClassName="lg:bottom-[calc(var(--cw)*-0.0178)] lg:right-[var(--aside-right)] lg:w-[calc(var(--cw)*0.46)]"
        titleSize={3.8}
        titleWidth={41}
        height={46}
        imageWidth={64}
        padTop={10.8}
      />

      <section aria-labelledby="benefits" className="bg-surface pt-12 lg:pt-[3vw]">
        <h2 id="benefits" className="sr-only">
          What VESPER S helps you do
        </h2>
        <PageContainer
          data-reveal-stagger
          className="grid gap-10 pb-12 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-border lg:pb-[3.5vw]"
        >
          {benefits.map((benefit) => (
            <FeatureCard key={benefit.title} {...benefit} className="lg:pl-[5.4vw] lg:pr-[2vw]" />
          ))}
        </PageContainer>
      </section>

      <section aria-labelledby="built-for" className="bg-mineral-50">
        <div className="grid items-center lg:grid-cols-[47.5%_1fr]">
          <DiagonalImage
            image={images.serviceVehicleDiagonal}
            cutTop={92}
            cutBottom={78}
            band={8.5}
            objectPosition="0% 60%"
            sizes="(min-width: 1024px) 48vw, 100vw"
            className="aspect-[16/7] lg:aspect-auto lg:h-[15.2vw]"
          />
          <div className="px-5 py-12 sm:px-8 lg:py-0 lg:pl-[4vw] lg:pr-[5vw]">
            <SectionHeading
              id="built-for"
              title="Built for mining service providers."
              description="A simple, powerful platform that keeps your people, equipment and jobs in sync — so you can deliver faster, stay compliant and grow your business."
            />
          </div>
        </div>
      </section>

      <section aria-labelledby="pricing-preview" className="bg-surface py-20">
        <PageContainer>
          <SectionHeading
            id="pricing-preview"
            eyebrow="Simple, transparent pricing"
            title="Choose the plan that fits your business."
            align="center"
          />
          <div data-reveal-stagger className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {pricingConfig.plans.map((plan) => (
              <PricingPreviewCard key={plan.id} plan={plan} />
            ))}
          </div>
          <div className="mt-8 flex flex-col items-center gap-3">
            <ButtonLink href={routes.pricing} variant="secondary" icon="arrow">
              Compare plans
            </ButtonLink>
            <ProvisionalPricingNotice />
          </div>
        </PageContainer>
      </section>

      <CTASection
        title="Get started with VESPER S today."
        description={`Try it free for ${pricingConfig.trialDays} days. No credit card required.`}
      />
    </>
  );
}
