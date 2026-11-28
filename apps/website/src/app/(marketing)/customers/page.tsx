import {
  BarChart3,
  CalendarDays,
  Cable,
  Cog,
  Droplets,
  Factory,
  Play,
  Smartphone,
  Timer,
  Wrench,
  HardHat,
} from 'lucide-react';
import { PageContainer } from '@/components/layout/PageContainer';
import { ButtonLink } from '@/components/marketing/ButtonLink';
import { CTASection } from '@/components/marketing/CTASection';
import { DiagonalImage } from '@/components/marketing/DiagonalImage';
import { FeatureCard } from '@/components/marketing/FeatureCard';
import { HeroSection } from '@/components/marketing/HeroSection';
import { SectionHeading } from '@/components/marketing/SectionHeading';
import { pricingConfig } from '@/config/pricing';
import { routes } from '@/config/site';
import { images } from '@/lib/images';
import { pageMetadata } from '@/lib/metadata';

export const metadata = pageMetadata({
  title: 'Customers',
  description:
    'VESPER S is designed for maintenance contractors, engineering workshops, hydraulic and electrical specialists, and equipment repair companies serving mining operations.',
  path: '/customers',
});

/*
 * Layout follows the approved "Trusted by Mining Service Providers" design. The design's
 * statistics, customer logos and testimonial are illustrative and are deliberately NOT
 * published — the same slots carry factual content until real, customer-approved
 * evidence exists. Swap it in here when it does.
 */

const highlights = [
  { icon: Smartphone, value: 'Web + mobile', label: 'Office and field on one platform' },
  {
    icon: CalendarDays,
    value: `${pricingConfig.trialDays}-day`,
    label: 'Free trial per organisation',
  },
  { icon: HardHat, value: 'Mining-first', label: 'Built around mine-site service work' },
];

const segments = [
  { icon: Cog, name: 'Maintenance', detail: 'Contractors' },
  { icon: Factory, name: 'Engineering', detail: 'Workshops' },
  { icon: Droplets, name: 'Hydraulic', detail: 'Repair specialists' },
  { icon: Cable, name: 'Electrical', detail: 'Contractors' },
  { icon: Wrench, name: 'Equipment', detail: 'Repair companies' },
];

const benefits = [
  {
    icon: Timer,
    title: 'Faster job turnaround',
    description: 'Reduce delays and keep clients running.',
  },
  {
    icon: Wrench,
    title: 'Better team coordination',
    description: 'The right people, on the right job, faster.',
  },
  {
    icon: BarChart3,
    title: 'More visibility and control',
    description: 'Track work, costs and performance in real time.',
  },
];

export default function CustomersPage() {
  return (
    <>
      <HeroSection
        title="Built for mining service providers."
        description="From maintenance contractors to specialist workshops, VESPER S is designed to help mining service providers run more efficient, reliable and profitable operations."
        image={images.workerTruckWide}
        imagePosition="72% 30%"
        actions={
          <>
            <ButtonLink href={routes.signUp} size="lg" icon="arrow">
              Start your {pricingConfig.trialDays}-day free trial
            </ButtonLink>
            <ButtonLink
              href={routes.demo}
              size="lg"
              variant="secondary"
              icon={<Play aria-hidden size={16} strokeWidth={1.75} />}
            >
              Book a demo
            </ButtonLink>
          </>
        }
        titleSize={4.4}
        height={35}
        titleWidth={36}
        imageWidth={62}
        wedge="polygon(80% 0, 100% 0, 100% 100%, 58% 100%)"
      />

      <PageContainer
        as="section"
        aria-labelledby="highlights"
        className="border-b border-border py-8 lg:py-[2.2vw]"
      >
        <h2 id="highlights" className="sr-only">
          At a glance
        </h2>
        <ul data-reveal-stagger className="grid gap-8 sm:grid-cols-3 sm:divide-x sm:divide-border">
          {highlights.map(({ icon: Icon, value, label }) => (
            <li key={value} className="flex items-center gap-5 sm:justify-center sm:px-4">
              <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-accent-surface text-brand-700">
                <Icon aria-hidden size={30} strokeWidth={1.5} />
              </span>
              <span>
                <span className="block text-[1.9rem] font-medium leading-tight text-charcoal-900">
                  {value}
                </span>
                <span className="block text-charcoal-700">{label}</span>
              </span>
            </li>
          ))}
        </ul>
      </PageContainer>

      <section aria-labelledby="segments" className="bg-surface py-12 lg:py-[3.4vw]">
        <PageContainer>
          <SectionHeading
            id="segments"
            eyebrow="Used across the mining value chain"
            title="Supporting the businesses that keep mines running."
            align="center"
          />
          <ul
            data-reveal-stagger
            className="mt-10 grid grid-cols-2 gap-y-8 sm:grid-cols-3 lg:grid-cols-5 lg:divide-x lg:divide-border"
          >
            {segments.map(({ icon: Icon, name, detail }) => (
              <li key={name} className="flex items-center justify-center gap-3 px-4 py-2">
                <Icon
                  aria-hidden
                  size={36}
                  strokeWidth={1.6}
                  className="shrink-0 text-charcoal-800"
                />
                <span className="leading-tight">
                  <span className="block text-lg font-medium text-charcoal-800">{name}</span>
                  <span className="block text-sm text-charcoal-600">{detail}</span>
                </span>
              </li>
            ))}
          </ul>
        </PageContainer>
      </section>

      <section aria-labelledby="stories" className="bg-surface">
        <div className="grid items-center lg:grid-cols-[45%_1fr]">
          <DiagonalImage
            image={images.technicianMachinery}
            cutTop={90}
            cutBottom={72}
            band={9}
            objectPosition="20% 40%"
            sizes="(min-width: 1024px) 45vw, 100vw"
            className="aspect-[16/9] lg:aspect-auto lg:h-[21.5vw]"
          />
          <div className="px-5 py-12 sm:px-8 lg:py-0 lg:pl-[3vw] lg:pr-[4.6vw]">
            <SectionHeading
              id="stories"
              eyebrow="Customer stories"
              title="Real stories from real operations."
            />
            <p
              data-reveal
              className="mt-4 max-w-xl border-l-2 border-brand-700 pl-4 text-lg leading-relaxed text-charcoal-700"
            >
              Customer stories will appear here once VESPER S customers have used it in live
              operations and approved what we publish. Until then, see it with your own jobs, teams
              and equipment.
            </p>
            <div className="mt-6">
              <ButtonLink href={routes.signUp} icon="arrow">
                Start your free trial
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>

      <PageContainer as="section" aria-labelledby="value" className="py-10 lg:py-[3vw]">
        <h2 id="value" className="sr-only">
          What VESPER S helps you achieve
        </h2>
        <div data-reveal-stagger className="grid gap-8 md:grid-cols-3 md:divide-x md:divide-border">
          {benefits.map((benefit) => (
            <FeatureCard
              key={benefit.title}
              {...benefit}
              variant="inline"
              className="md:px-6 first:md:pl-0"
            />
          ))}
        </div>
      </PageContainer>

      <CTASection
        title="Run your mining service business on VESPER S."
        description={`Get started with VESPER S free for ${pricingConfig.trialDays} days. No credit card required.`}
      />
    </>
  );
}
