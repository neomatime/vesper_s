import { cx } from '@vesper-s/ui-web';
import {
  ArrowRight,
  BarChart3,
  Box,
  CalendarCheck,
  CalendarClock,
  Camera,
  CircleCheck,
  ClipboardList,
  CreditCard,
  FileText,
  Mountain,
  SearchCheck,
  Settings,
  ShieldCheck,
  Smartphone,
  Truck,
  UsersRound,
  Wrench,
  Zap,
} from 'lucide-react';
import Image from 'next/image';
import { PageContainer } from '@/components/layout/PageContainer';
import { ButtonLink } from '@/components/marketing/ButtonLink';
import { CTASection } from '@/components/marketing/CTASection';
import { FeatureCard } from '@/components/marketing/FeatureCard';
import { HeroSection } from '@/components/marketing/HeroSection';
import { PhoneMockup, ProductMockup } from '@/components/marketing/ProductMockup';
import { SectionHeading } from '@/components/marketing/SectionHeading';
import { TrustStrip } from '@/components/marketing/TrustStrip';
import { pricingConfig } from '@/config/pricing';
import { routes, salesHref } from '@/config/site';
import { images } from '@/lib/images';
import { pageMetadata } from '@/lib/metadata';

export const metadata = pageMetadata({
  title: 'Product',
  description:
    'Service requests, work orders, dispatch, field teams, equipment, quotations and invoicing in one platform — with a mobile app for technicians in the field.',
  path: '/product',
});

const modules = [
  {
    icon: ClipboardList,
    title: 'Service Requests',
    description: 'Capture and track service requests from your mining clients.',
  },
  {
    icon: Wrench,
    title: 'Work Orders',
    description: 'Turn requests into trackable work orders with full visibility.',
  },
  {
    icon: CalendarClock,
    title: 'Dispatch & Scheduling',
    description: 'Assign work, schedule teams, and keep jobs on track.',
  },
  {
    icon: UsersRound,
    title: 'Field Teams',
    description: 'Coordinate technicians, track progress, and manage availability.',
  },
  {
    icon: Box,
    title: 'Equipment & Repairs',
    description: 'Manage equipment, repairs, and maintenance history.',
  },
  {
    icon: FileText,
    title: 'Quotations & Invoicing',
    description: 'Create quotes, manage approvals, and send invoices faster.',
  },
];

const workflow = [
  { icon: FileText, title: 'Request', description: 'Capture the service request' },
  { icon: SearchCheck, title: 'Assess', description: 'Review scope and cost' },
  { icon: CircleCheck, title: 'Approve', description: 'Get client / contract approval' },
  { icon: Truck, title: 'Dispatch', description: 'Assign team and equipment' },
  { icon: Wrench, title: 'Repair', description: 'Execute work and log progress' },
  { icon: ShieldCheck, title: 'Close', description: 'Verify, invoice, and complete' },
];

const benefits = [
  {
    icon: Zap,
    title: 'Faster response times',
    description: 'Get the right team on site sooner and keep operations moving.',
  },
  {
    icon: ShieldCheck,
    title: 'Better SLA control',
    description: 'Track commitments, spot risks early, and keep clients satisfied.',
  },
  {
    icon: Settings,
    title: 'Equipment uptime support',
    description: 'Manage repairs and maintenance to keep critical equipment in service.',
  },
  {
    icon: BarChart3,
    title: 'Revenue visibility',
    description: 'Track quotes, work, and invoicing for a clearer view of performance.',
  },
];

function Check({ children }: { children: string }) {
  return (
    <li className="flex items-start gap-3">
      <CircleCheck
        aria-hidden
        size={20}
        className="mt-0.5 shrink-0 text-brand-700"
        strokeWidth={1.75}
      />
      {children}
    </li>
  );
}

export default function ProductPage() {
  return (
    <>
      <HeroSection
        title="Everything your mining service business needs to run smoothly."
        description="VESPER S helps service providers manage requests, work orders, field teams, equipment, quotations, and invoicing across all your mining clients."
        image={images.workerTruckWide}
        imagePosition="65% 30%"
        actions={
          <>
            <ButtonLink href={routes.signUp} size="lg" icon="arrow">
              Start your {pricingConfig.trialDays}-day free trial
            </ButtonLink>
            <ButtonLink href={salesHref} size="lg" variant="secondary" icon="arrow">
              Book a demo
            </ButtonLink>
          </>
        }
        aside={<ProductMockup screen="workflow" priority className="lg:translate-y-[4%]" />}
        className="lg:min-h-[600px]"
      />

      <PageContainer
        as="section"
        aria-labelledby="assurances"
        className="border-b border-border py-10"
      >
        <h2 id="assurances" className="sr-only">
          Why teams choose VESPER S
        </h2>
        <TrustStrip
          items={[
            { icon: CreditCard, label: 'No credit card required' },
            { icon: Zap, label: 'Fast setup' },
            { icon: Smartphone, label: 'Mobile-ready' },
            { icon: Mountain, label: 'Built for mining service providers' },
          ]}
        />
      </PageContainer>

      <section aria-labelledby="modules" className="bg-mineral-50 py-20">
        <PageContainer>
          <SectionHeading
            id="modules"
            eyebrow="Core product modules"
            title="All the tools to manage your mining service operations."
            align="center"
          />
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            {modules.map((module) => (
              <FeatureCard key={module.title} {...module} variant="card" size="sm" />
            ))}
          </div>

          <div className="mt-8 grid gap-8 rounded-xl border border-border bg-surface p-6 shadow-card lg:grid-cols-[minmax(0,18rem)_1fr] lg:items-center lg:p-10">
            <div className="lg:border-r lg:border-border lg:pr-10">
              <p className="eyebrow">Service workflow</p>
              <h2 className="mt-3 text-3xl leading-tight text-charcoal-900">
                From request to completed job.
              </h2>
              <p className="mt-3 text-charcoal-600">
                A simple, end-to-end workflow that keeps your people, jobs, and clients in sync.
              </p>
            </div>
            <div>
              <ol className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
                {workflow.map((step, index) => (
                  <li key={step.title} className="relative">
                    <div
                      className={cx(
                        'flex h-full flex-col items-center rounded-lg border px-3 py-5 text-center',
                        step.title === 'Dispatch'
                          ? 'border-brand-600 bg-accent-surface'
                          : 'border-border bg-surface',
                      )}
                    >
                      <step.icon
                        aria-hidden
                        size={26}
                        strokeWidth={1.5}
                        className="text-brand-700"
                      />
                      <h3 className="mt-3 font-medium text-charcoal-900">
                        <span className="sr-only">Step {index + 1}: </span>
                        {step.title}
                      </h3>
                      <p className="mt-1 text-xs leading-snug text-charcoal-600">
                        {step.description}
                      </p>
                    </div>
                    {index < workflow.length - 1 ? (
                      <ArrowRight
                        aria-hidden
                        size={16}
                        className="absolute -right-3 top-1/2 hidden -translate-y-1/2 text-charcoal-500 xl:block"
                      />
                    ) : null}
                  </li>
                ))}
              </ol>
              <p className="mt-5 text-sm text-charcoal-600">
                Approval follows each client&apos;s contractual authorisation and quotation
                requirements where they apply.
              </p>
            </div>
          </div>
        </PageContainer>
      </section>

      <section aria-labelledby="experience" className="bg-surface">
        <div className="grid items-center gap-10 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="relative aspect-[16/10] overflow-hidden lg:aspect-auto lg:h-full lg:min-h-[420px]">
            <Image
              src={images.heroWorkerTruck.src}
              alt={images.heroWorkerTruck.alt}
              fill
              placeholder="blur"
              sizes="(min-width: 1024px) 45vw, 100vw"
              className="object-cover object-[70%_30%]"
            />
            <div
              aria-hidden
              className="absolute inset-y-0 right-0 w-1/3 bg-gradient-to-b from-brand-700 to-forest diagonal-right"
            />
          </div>
          <div className="grid gap-10 px-5 pb-16 sm:px-8 lg:grid-cols-2 lg:items-center lg:py-16 lg:pl-0 lg:pr-12">
            <div>
              <SectionHeading
                id="experience"
                eyebrow="Product experience"
                title="Operational clarity, from site to office."
                description="Keep service requests, work orders, teams, equipment, and client commitments in one place — with real-time visibility and clear, actionable insights."
              />
              <ul className="mt-6 flex flex-col gap-3 text-[0.95rem] text-charcoal-800">
                <Check>Track work and performance in real time</Check>
                <Check>Coordinate teams and equipment across sites</Check>
                <Check>Give mining clients clear, up-to-date visibility</Check>
              </ul>
            </div>
            <ProductMockup showPhone={false} />
          </div>
        </div>
      </section>

      <section
        aria-labelledby="mobile-app"
        className="relative overflow-hidden border-y border-border bg-mineral-50"
      >
        <PageContainer className="grid items-center gap-12 py-16 lg:grid-cols-[12rem_1fr_1fr] lg:py-12">
          <div className="relative mx-auto w-40 lg:w-full">
            <div
              aria-hidden
              className="absolute -left-10 bottom-0 h-3/4 w-2/3 bg-brand-700 [clip-path:polygon(55%_0,100%_0,45%_100%,0_100%)]"
            />
            <PhoneMockup className="relative w-full" />
          </div>
          <div className="lg:border-r lg:border-border lg:pr-12">
            <SectionHeading
              id="mobile-app"
              eyebrow="Mobile app"
              title="Get work done in the field."
              description="Give your technicians a simple, powerful mobile app to receive jobs, update work status, capture notes and photos, and close work — anytime, anywhere on site."
            />
          </div>
          <ul className="flex flex-col gap-6 text-charcoal-800">
            {[
              { icon: CalendarCheck, label: 'Receive and manage assigned jobs' },
              { icon: Camera, label: 'Capture notes and photos on site' },
              { icon: CircleCheck, label: 'Update status and close work in the field' },
            ].map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-4">
                <Icon aria-hidden size={26} strokeWidth={1.5} className="shrink-0 text-brand-700" />
                {label}
              </li>
            ))}
          </ul>
        </PageContainer>
      </section>

      <section aria-labelledby="impact" className="bg-surface py-20">
        <PageContainer>
          <SectionHeading
            id="impact"
            eyebrow="The impact"
            title="Drive a more efficient and profitable service business."
            align="center"
          />
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {benefits.map((benefit) => (
              <FeatureCard key={benefit.title} {...benefit} variant="card" />
            ))}
          </div>
        </PageContainer>
      </section>

      <CTASection
        title="Start running a more efficient mining service business."
        description={`Try VESPER S free for ${pricingConfig.trialDays} days. No credit card required.`}
      />
    </>
  );
}
