import { cx } from '@vesper-s/ui-web';
import Image from 'next/image';
import { images } from '@/lib/images';

/**
 * Approved VESPER S device mockups.
 * - `web-and-mobile`: laptop (operations overview) with the mobile app beside it.
 * - `laptop`: the web app on its own.
 */
export function ProductMockup({
  variant = 'web-and-mobile',
  priority = false,
  className,
}: {
  variant?: 'web-and-mobile' | 'laptop';
  priority?: boolean;
  className?: string;
}) {
  const image =
    variant === 'laptop' ? images.mockupLaptopOverview : images.mockupLaptopPhoneOverview;
  return (
    <Image
      src={image.src}
      alt={image.alt}
      priority={priority}
      sizes="(min-width: 1024px) 45vw, 92vw"
      className={cx('h-auto w-full', className)}
    />
  );
}

/** Mobile app on its own. */
export function PhoneMockup({ className }: { className?: string }) {
  return (
    <Image
      src={images.mockupPhoneJobs.src}
      alt={images.mockupPhoneJobs.alt}
      sizes="(min-width: 1024px) 18vw, 50vw"
      className={cx('h-auto drop-shadow-[0_20px_30px_rgba(23,26,24,0.22)]', className)}
    />
  );
}
