import { cx } from '@vesper-s/ui-web';
import {
  BookOpen,
  Download,
  FileText,
  Megaphone,
  Play,
  PlayCircle,
  type LucideIcon,
} from 'lucide-react';
import Link from 'next/link';
import { PageContainer } from '@/components/layout/PageContainer';
import { ButtonLink } from '@/components/marketing/ButtonLink';
import { CTASection } from '@/components/marketing/CTASection';
import { DiagonalImage } from '@/components/marketing/DiagonalImage';
import { HeroSection } from '@/components/marketing/HeroSection';
import { ResourceCard } from '@/components/marketing/ResourceCard';
import { pricingConfig } from '@/config/pricing';
import {
  featuredResource,
  isPublished,
  resourceCategories,
  resources,
  type ResourceCategory,
} from '@/content/resources';
import { images } from '@/lib/images';
import { pageMetadata } from '@/lib/metadata';

export const metadata = pageMetadata({
  title: 'Resources',
  description:
    'Practical insights, guides, templates and product updates for mining service providers using VESPER S.',
  path: '/resources',
});

const categoryIcons: Record<ResourceCategory, LucideIcon> = {
  article: BookOpen,
  video: PlayCircle,
  guide: FileText,
  template: Download,
  'product-update': Megaphone,
};

const sectionFor: Record<ResourceCategory, string> = {
  article: '#latest-articles',
  video: '#latest-articles',
  guide: '#featured',
  template: '#guides-templates',
  'product-update': '#product-updates',
};

export default function ResourcesPage() {
  const articles = resources.filter((r) => r.category === 'article');
  const templates = resources.filter((r) => r.category === 'template' || r.category === 'guide');
  const updates = resources.filter((r) => r.category === 'product-update');
  const featuredLive = isPublished(featuredResource);

  return (
    <>
      <HeroSection
        title="Resources for mining service providers."
        description="Practical insights, guides and updates to help you run a more efficient, safer and more profitable service business."
        image={images.heroWorkerTruck}
        imagePosition="70% 30%"
        actions={
          <>
            <ButtonLink href="#latest-articles" size="lg" icon="arrow">
              Explore resources
            </ButtonLink>
            <ButtonLink
              href="#product-updates"
              size="lg"
              variant="secondary"
              icon={<Play aria-hidden size={16} strokeWidth={1.75} />}
            >
              Get product updates
            </ButtonLink>
          </>
        }
        titleSize={4}
        height={32.5}
        titleWidth={37}
        imageWidth={66}
        wedge="polygon(84% 0, 100% 0, 100% 100%, 54% 100%)"
      />

      <PageContainer
        as="section"
        aria-labelledby="categories"
        className="border-b border-border py-8 lg:py-[2.2vw]"
      >
        <h2 id="categories" className="sr-only">
          Resource categories
        </h2>
        <ul
          data-reveal-stagger
          className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-5 lg:divide-x lg:divide-border"
        >
          {resourceCategories.map((category) => {
            const Icon = categoryIcons[category.id];
            return (
              <li key={category.id} className="lg:px-5 first:lg:pl-0">
                <Link
                  href={sectionFor[category.id]}
                  className="group flex items-center gap-4 rounded-md"
                >
                  <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-accent-surface text-brand-700 transition-colors group-hover:bg-brand-100">
                    <Icon aria-hidden size={26} strokeWidth={1.5} />
                  </span>
                  <span>
                    <span className="block font-medium text-charcoal-900">{category.label}</span>
                    <span className="block text-sm text-charcoal-600">{category.description}</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </PageContainer>

      <PageContainer
        as="section"
        id="featured"
        aria-labelledby="featured-title"
        className="scroll-mt-24 py-10 lg:py-[1.6vw]"
      >
        <div
          data-reveal
          className="grid overflow-hidden rounded-xl border border-border bg-surface shadow-card lg:grid-cols-[44%_1fr]"
        >
          <DiagonalImage
            image={images.truckDustDiagonal}
            cutTop={92}
            cutBottom={74}
            band={8}
            objectPosition="10% 50%"
            sizes="(min-width: 1024px) 42vw, 100vw"
            className="aspect-[16/8] lg:aspect-auto lg:h-[18.4vw]"
          />
          <div className="flex flex-col justify-center p-8 lg:p-10">
            <span
              className={cx(
                'w-fit rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.15em]',
                featuredLive
                  ? 'bg-accent-surface text-brand-800'
                  : 'bg-mineral-100 text-charcoal-600',
              )}
            >
              {featuredLive ? 'Featured' : 'Coming soon'}
            </span>
            <h2 id="featured-title" className="mt-4 text-3xl leading-tight text-charcoal-900">
              {featuredResource.title}
            </h2>
            <p className="mt-3 text-charcoal-600">{featuredResource.summary}</p>
            {isPublished(featuredResource) ? (
              <ButtonLink
                href={featuredResource.href}
                variant="secondary"
                icon="arrow"
                className="mt-6 w-fit"
              >
                Read article
              </ButtonLink>
            ) : (
              <p className="mt-6 text-sm text-charcoal-500">This guide is being written.</p>
            )}
          </div>
        </div>
      </PageContainer>

      <PageContainer
        as="section"
        aria-label="Library"
        className="grid gap-12 pb-16 lg:grid-cols-2 lg:gap-16"
      >
        <div id="latest-articles" className="scroll-mt-24 lg:border-r lg:border-border lg:pr-16">
          <h2 className="text-3xl text-charcoal-900">Latest articles</h2>
          <div data-reveal-stagger className="mt-4 divide-y divide-border">
            {articles.map((resource) => (
              <ResourceCard key={resource.id} resource={resource} />
            ))}
          </div>
        </div>
        <div id="guides-templates" className="scroll-mt-24">
          <h2 className="text-3xl text-charcoal-900">Guides &amp; templates</h2>
          <div data-reveal-stagger className="mt-4 divide-y divide-border">
            {templates.map((resource) => (
              <ResourceCard key={resource.id} resource={resource} />
            ))}
          </div>
        </div>
      </PageContainer>

      <PageContainer
        as="section"
        id="product-updates"
        aria-labelledby="updates-title"
        className="scroll-mt-24 pb-16"
      >
        <div className="rounded-xl border border-dashed border-charcoal-300 bg-mineral-50 p-8">
          <h2 id="updates-title" className="text-2xl text-charcoal-900">
            Product updates
          </h2>
          {updates.length > 0 ? (
            <div data-reveal-stagger className="mt-4 divide-y divide-border">
              {updates.map((resource) => (
                <ResourceCard key={resource.id} resource={resource} />
              ))}
            </div>
          ) : (
            <p className="mt-2 max-w-2xl text-charcoal-600">
              Release notes and what&apos;s new in VESPER S will be published here from launch.
            </p>
          )}
        </div>
      </PageContainer>

      <CTASection
        title="Ready to streamline your service operations?"
        description={`Try VESPER S free for ${pricingConfig.trialDays} days. No credit card required.`}
      />
    </>
  );
}
