import { cx } from '@vesper-s/ui-web';
import Image, { type StaticImageData } from 'next/image';
import type { CSSProperties, ReactNode } from 'react';
import { PageContainer } from '../layout/PageContainer';

/**
 * Page hero matching the approved designs: light, left-aligned copy over mining
 * photography that fades to white on the left, with an emerald wedge on the right edge.
 * On large screens the layout scales with the viewport (sizes in vw, as in the designs);
 * on small screens the image sits below the copy so the subject is never obscured.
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
  titleSize = 4,
  height = 40,
  imageWidth = 64,
  padTop = 8.5,
  titleWidth = 46,
  fade = 'linear-gradient(to right, transparent, rgba(0,0,0,0.35) 22%, black 62%)',
  wedge = 'polygon(86% 0, 100% 0, 100% 100%, 46% 100%)',
  asideClassName,
  className,
}: {
  title: ReactNode;
  description: ReactNode;
  image: { src: StaticImageData; alt: string };
  /** CSS object-position for the photo. */
  imagePosition?: string;
  /** Draw the emerald wedge (set false when the photo already contains one). */
  diagonal?: boolean;
  actions?: ReactNode;
  footnote?: ReactNode;
  /** Content laid over the right side on large screens (e.g. device mockups). */
  aside?: ReactNode;
  /** Large-screen heading size in vw. */
  titleSize?: number;
  /** Large-screen hero height in vw. */
  height?: number;
  /** Large-screen photo width as a percentage of the hero. */
  imageWidth?: number;
  /** Large-screen space above the heading in vw (clears the overlaid header). */
  padTop?: number;
  /** Large-screen heading width in vw (controls where the heading wraps). */
  titleWidth?: number;
  /** Large-screen CSS mask that fades the photo into the white copy area. */
  fade?: string;
  /** clip-path polygon for the emerald wedge within the right third of the photo. */
  wedge?: string;
  asideClassName?: string;
  className?: string;
}) {
  // Copy and devices scale with the content width (the viewport, capped at the page's
  // 1520px max width) so the hero keeps the design's proportions on very wide screens.
  const vars = {
    '--cw': 'min(100vw, 1520px)',
    '--hero-title': `calc(var(--cw) * ${titleSize / 100})`,
    '--hero-height': `calc(var(--cw) * ${height / 100})`,
    '--hero-image': `${imageWidth}%`,
    '--hero-top': `calc(var(--cw) * ${padTop / 100})`,
    '--hero-title-width': `calc(var(--cw) * ${titleWidth / 100})`,
    '--hero-fade': fade,
    // Right offset that keeps devices inside the content width on wide screens.
    '--aside-right': 'calc((100vw - var(--cw)) / 2 + var(--cw) * 0.03)',
  } as CSSProperties;

  return (
    <section
      style={vars}
      className={cx(
        'relative isolate flex flex-col overflow-hidden bg-surface lg:block lg:min-h-[var(--hero-height)]',
        className,
      )}
    >
      <div
        data-hero-media
        className="relative order-1 aspect-[16/10] w-full [mask-image:linear-gradient(to_bottom,transparent,black_35%)] sm:aspect-[16/8] lg:absolute lg:inset-y-0 lg:right-0 lg:aspect-auto lg:w-[var(--hero-image)] lg:[mask-image:var(--hero-fade)]"
      >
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
        {diagonal ? (
          <div
            aria-hidden
            className="absolute inset-y-0 right-0 w-[36%] bg-gradient-to-b from-brand-800 to-forest"
            style={{ clipPath: wedge }}
          />
        ) : null}
      </div>

      <PageContainer className="relative z-10 pb-10 pt-28 sm:pt-32 lg:pb-[4vw] lg:pt-[max(var(--hero-top),6rem)]">
        <div className="max-w-xl lg:max-w-[calc(var(--cw)*0.46)]">
          <h1
            data-hero-step
            className="text-[2.5rem] leading-[1.08] text-charcoal-900 sm:text-5xl lg:max-w-[var(--hero-title-width)] lg:text-[length:var(--hero-title)]"
          >
            {title}
          </h1>
          <div
            data-hero-step
            style={{ '--step': 1 } as CSSProperties}
            className="mt-5 max-w-[36rem] text-lg leading-relaxed text-charcoal-700 lg:max-w-[calc(var(--cw)*0.4)] lg:text-[clamp(1rem,1.45vw,1.25rem)]"
          >
            {description}
          </div>
          {actions ? (
            <div
              data-hero-step
              style={{ '--step': 2 } as CSSProperties}
              className="mt-8 flex flex-wrap gap-3 lg:mt-[3vw]"
            >
              {actions}
            </div>
          ) : null}
          {footnote ? (
            <div data-hero-step style={{ '--step': 3 } as CSSProperties} className="mt-6">
              {footnote}
            </div>
          ) : null}
        </div>
      </PageContainer>

      {aside ? (
        <div
          data-hero-device
          className={cx(
            'relative z-10 order-2 mx-auto -mt-16 w-full max-w-3xl px-5 pb-10 sm:-mt-24 lg:absolute lg:mt-0 lg:max-w-none lg:px-0 lg:pb-0',
            asideClassName ??
              'lg:bottom-0 lg:right-[var(--aside-right)] lg:w-[calc(var(--cw)*0.46)]',
          )}
        >
          {aside}
        </div>
      ) : null}
    </section>
  );
}
