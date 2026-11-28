import { cx } from '@vesper-s/ui-web';
import Image, { type StaticImageData } from 'next/image';
import type { ReactNode } from 'react';
import { PageContainer } from '../layout/PageContainer';

/**
 * Page hero: light, left-aligned copy over mining photography that fades to white on the
 * left, with an optional restrained emerald diagonal on the right edge. On small screens
 * the image sits below the copy so the subject is never obscured.
 */
export function HeroSection({
  title,
  description,
  image,
  imagePosition = 'center',
  diagonal = true,
  actions,
  footnote,
  aside,
  className,
}: {
  title: ReactNode;
  description: ReactNode;
  image: { src: StaticImageData; alt: string };
  /** CSS object-position for the photo. */
  imagePosition?: string;
  /** Draw the CSS emerald wedge (set false when the photo already contains one). */
  diagonal?: boolean;
  actions?: ReactNode;
  footnote?: ReactNode;
  /** Content laid over the right side on large screens (e.g. device mockups). */
  aside?: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cx(
        'relative isolate flex flex-col overflow-hidden bg-surface lg:block',
        className,
      )}
    >
      <div className="relative order-1 aspect-[16/10] w-full sm:aspect-[16/8] lg:absolute lg:inset-y-0 lg:right-0 lg:aspect-auto lg:w-[66%]">
        <Image
          src={image.src}
          alt={image.alt}
          fill
          priority
          placeholder="blur"
          sizes="(min-width: 1024px) 66vw, 100vw"
          className="object-cover"
          style={{ objectPosition: imagePosition }}
        />
        {/* Fade the photo into the white copy area. */}
        <div className="absolute inset-0 bg-gradient-to-b from-surface via-surface/10 to-transparent lg:bg-gradient-to-r lg:from-surface lg:via-surface/40 lg:to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-1/4 bg-gradient-to-t from-surface/90 to-transparent lg:h-1/5" />
        {diagonal ? (
          <div
            aria-hidden
            className="absolute inset-y-0 right-0 w-[34%] bg-gradient-to-b from-brand-800 to-forest diagonal-right"
          />
        ) : null}
      </div>

      <PageContainer className="relative z-10 pb-10 pt-28 sm:pt-32 lg:min-h-[560px] lg:pb-24 lg:pt-36">
        <div className="max-w-xl">
          <h1 className="text-[2.5rem] leading-[1.08] text-charcoal-900 sm:text-5xl lg:text-[3.6rem]">
            {title}
          </h1>
          <div className="mt-6 text-lg leading-relaxed text-charcoal-700 lg:text-xl">
            {description}
          </div>
          {actions ? <div className="mt-9 flex flex-wrap gap-3">{actions}</div> : null}
          {footnote ? <div className="mt-6">{footnote}</div> : null}
        </div>
      </PageContainer>

      {aside ? (
        <div className="relative z-10 order-2 mx-auto -mt-16 w-full max-w-3xl px-5 pb-10 sm:-mt-24 lg:absolute lg:bottom-0 lg:right-[3%] lg:mt-0 lg:w-[46%] lg:max-w-none lg:px-0 lg:pb-0">
          {aside}
        </div>
      ) : null}
    </section>
  );
}
