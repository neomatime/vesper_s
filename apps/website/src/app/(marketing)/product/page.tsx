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
  Play,
  SearchCheck,
  Settings,
  ShieldCheck,
  Smartphone,
  Truck,
  UsersRound,
  Wrench,
  Zap,
} from 'lucide-react';
import { PageContainer } from '@/components/layout/PageContainer';
import { ButtonLink } from '@/components/marketing/ButtonLink';
import { CTASection } from '@/components/marketing/CTASection';
import { DiagonalImage } from '@/components/marketing/DiagonalImage';
import { FeatureCard } from '@/components/marketing/FeatureCard';
import { HeroSection } from '@/components/marketing/HeroSection';
import { PhoneMockup, ProductMockup } from '@/components/marketing/ProductMockup';
import { SectionHeading } from '@/components/marketing/SectionHeading';
import { TrustStrip } from '@/components/marketing/TrustStrip';
import { pricingConfig } from '@/config/pricing';
import { routes } from '@/config/site';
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
        image={images.truckDiagonalRight}
        imagePosition="50% 56%"
        diagonal={false}
        fade="linear-gradient(to right, transparent 4%, rgba(0,0,0,0.2) 26%, rgba(0,0,0,0.8) 42%, black 54%)"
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
        aside={<ProductMockup priority />}
        asideClassName="lg:bottom-[calc(var(--cw)*-0.0155)] lg:right-[var(--aside-right)] lg:w-[calc(var(--cw)*0.4)]"
        titleSize={3.1}
        height={30.5}
        imageWidth={80}
      />

      <PageContainer as="section" aria-labelledby="assurances" className="py-8 lg:py-[2.6vw]">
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

      <section aria-labelledby="modules" className="bg-mineral-50 py-14 lg:py-[2vw]">
        <PageContainer>
          <SectionHeading
            id="modules"
            eyebrow="Core product modules"
            title="All the tools to manage your mining service operations."
            align="center"
          />
          <div
            data-reveal-stagger
            className="mt-8 grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:mt-[2vw] lg:grid-cols-6"
          >
            {modules.map((module) => (
              <FeatureCard
                key={module.title}
                {...module}
                variant="card"
                size="sm"
                href={routes.demo}
              />
            ))}
          </div>

          <div
            data-reveal
            className="mt-5 grid gap-8 rounded-xl border border-border bg-surface p-6 shadow-card lg:grid-cols-[24%_1fr] lg:items-center lg:p-[2vw]"
          >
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
              <ol
                data-reveal-stagger
                className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6 lg:gap-[2vw]"
              >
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
                        className="absolute right-[-1.6vw] top-1/2 hidden -translate-y-1/2 text-charcoal-500 lg:block"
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
        <div className="grid items-center lg:grid-cols-[36%_1fr_33%] lg:items-stretch">
          <DiagonalImage
            image={images.workerTruckDiagonal}
            cutTop={86}
            cutBottom={66}
            band={10}
            objectPosition="72% 40%"
            sizes="(min-width: 1024px) 36vw, 100vw"
            className="aspect-[16/8] lg:aspect-auto lg:h-auto lg:min-h-[18.5vw]"
          />
          <div className="px-5 py-10 sm:px-8 lg:self-center lg:px-[2vw] lg:py-[1.5vw]">
            <SectionHeading
              id="experience"
              eyebrow="Product experience"
              title="Operational clarity, from site to office."
              size="sm"
              description="Keep service requests, work orders, teams, equipment, and client commitments in one place — with real-time visibility and clear, actionable insights."
            />
            <ul
              data-reveal-stagger
              className="mt-4 flex flex-col gap-2 text-[0.95rem] text-charcoal-800"
            >
              <Check>Track work and performance in real time</Check>
              <Check>Coordinate teams and equipment across sites</Check>
              <Check>Give mining clients clear, up-to-date visibility</Check>
            </ul>
          </div>
          <div className="px-5 pb-10 sm:px-8 lg:self-center lg:px-0 lg:pb-0 lg:pr-[0.6vw]">
            <div data-reveal>
              <ProductMockup variant="laptop" />
            </div>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="mobile-app"
        className="relative border-y border-border bg-mineral-50"
      >
        <PageContainer className="grid items-center gap-10 py-14 lg:grid-cols-[19vw_1fr_1fr] lg:gap-[4vw] lg:py-[1.5vw]">
          <div className="relative mx-auto w-48 lg:mx-0 lg:w-full">
            <div
              aria-hidden
              className="absolute inset-x-[-12%] bottom-[8%] top-[25%] bg-gradient-to-b from-brand-600 to-brand-800 [clip-path:polygon(62%_0,100%_0,38%_100%,0_100%)]"
            />
            <div data-reveal className="relative">
              <PhoneMockup className="mx-auto w-[58%]" />
            </div>
          </div>
          <div className="lg:border-r lg:border-border lg:pr-[4vw]">
            <SectionHeading
              id="mobile-app"
              eyebrow="Mobile app"
              title="Get work done in the field."
              size="sm"
              description="Give your technicians a simple, powerful mobile app to receive jobs, update work status, capture notes and photos, and close work — anytime, anywhere on site."
            />
          </div>
          <ul data-reveal-stagger className="flex flex-col gap-6 text-charcoal-800">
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

      <section aria-labelledby="impact" className="bg-surface py-14 lg:py-[2.4vw]">
        <PageContainer>
          <SectionHeading
            id="impact"
            eyebrow="The impact"
            title="Drive a more efficient and profitable service business."
            align="center"
          />
          <div data-reveal-stagger className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {benefits.map((benefit) => (
              <FeatureCard key={benefit.title} {...benefit} variant="card" layout="row" />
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
