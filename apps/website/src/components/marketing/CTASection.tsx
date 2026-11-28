import Image from 'next/image';
import type { ReactNode } from 'react';
import { routes } from '@/config/site';
import { images } from '@/lib/images';
import { PageContainer } from '../layout/PageContainer';
import { ButtonLink } from './ButtonLink';

/** Dark emerald closing band with the free-trial call to action. */
export function CTASection({
  title,
  description,
  secondary,
}: {
  title: string;
  description: string;
  secondary?: ReactNode;
}) {
  return (
    <section aria-labelledby="closing-cta" className="relative isolate overflow-hidden bg-forest">
      <Image
        src={images.ctaEmeraldRock.src}
        alt=""
        fill
        sizes="100vw"
        placeholder="blur"
        className="-z-10 object-cover object-right opacity-90"
      />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-forest via-forest/85 to-forest/20" />
      <PageContainer
        data-reveal
        className="flex flex-col gap-8 py-14 md:flex-row md:items-center md:justify-between lg:py-16"
      >
        <div>
          <h2 id="closing-cta" className="text-3xl text-mineral-0 sm:text-[2.1rem]">
            {title}
          </h2>
          <p className="mt-2 text-lg text-mineral-0/85">{description}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <ButtonLink href={routes.signUp} variant="onDark" size="lg" icon="arrow">
            Start your free trial
          </ButtonLink>
          {secondary}
        </div>
      </PageContainer>
    </section>
  );
}
