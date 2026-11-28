import { cx } from '@vesper-s/ui-web';
import Image from 'next/image';
import { images } from '@/lib/images';

/**
 * Web + mobile product mockup: laptop with the phone overlapping its right edge.
 * `screen` chooses the laptop artwork.
 */
export function ProductMockup({
  screen = 'dashboard',
  showPhone = true,
  priority = false,
  className,
}: {
  screen?: 'dashboard' | 'workflow';
  showPhone?: boolean;
  priority?: boolean;
  className?: string;
}) {
  const laptop =
    screen === 'dashboard' ? images.mockupLaptopDashboard : images.mockupLaptopWorkflow;
  return (
    <div className={cx('relative', showPhone && 'pr-[16%]', className)}>
      <Image
        src={laptop.src}
        alt={laptop.alt}
        priority={priority}
        sizes="(min-width: 1024px) 40vw, 90vw"
        className="h-auto w-full drop-shadow-[0_24px_40px_rgba(23,26,24,0.18)]"
      />
      {showPhone ? (
        <Image
          src={images.mockupPhoneJobs.src}
          alt={images.mockupPhoneJobs.alt}
          priority={priority}
          sizes="(min-width: 1024px) 12vw, 26vw"
          className="absolute bottom-[-2%] right-0 h-auto w-[27%] drop-shadow-[0_20px_30px_rgba(23,26,24,0.22)]"
        />
      ) : null}
    </div>
  );
}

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
