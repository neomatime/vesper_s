import { CalendarCheck, FileText, UsersRound, Wrench } from 'lucide-react';
import Image from 'next/image';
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
        aside={<ProductMockup priority className="lg:translate-y-[12%]" />}
        className="lg:min-h-[660px]"
      />

      <section
        aria-labelledby="benefits"
        className="border-b border-border bg-surface pt-16 lg:pt-24"
      >
        <h2 id="benefits" className="sr-only">
          What VESPER S helps you do
        </h2>
        <PageContainer className="grid gap-10 pb-16 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-border">
          {benefits.map((benefit) => (
            <FeatureCard key={benefit.title} {...benefit} className="lg:px-10" />
          ))}
        </PageContainer>
      </section>

      <section aria-labelledby="built-for" className="bg-mineral-50">
        <div className="grid items-center lg:grid-cols-2">
          <div className="relative aspect-[16/9] lg:aspect-auto lg:h-[340px]">
            <Image
              src={images.serviceVehicleDiagonal.src}
              alt={images.serviceVehicleDiagonal.alt}
              fill
              placeholder="blur"
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
          <div className="px-5 py-14 sm:px-8 lg:px-16">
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
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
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
