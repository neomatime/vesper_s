import { cx } from '@vesper-s/ui-web';
import Image, { type StaticImageData } from 'next/image';
import type { CSSProperties } from 'react';

/**
 * Photograph with the approved VESPER S treatment: the right edge is cut on a diagonal
 * (further right at the top than at the bottom) and followed by a solid emerald band of
 * the same slant, with the page background beyond it.
 *
 * `cutTop` / `cutBottom` are where the cut meets the top and bottom edges, as a
 * percentage of the container width; `band` is the band width in the same units.
 */
export function DiagonalImage({
  image,
  cutTop = 88,
  cutBottom = 66,
  band = 7,
  objectPosition = 'center',
  sizes,
  priority,
  className,
}: {
  image: { src: StaticImageData; alt: string };
  cutTop?: number;
  cutBottom?: number;
  band?: number;
  objectPosition?: string;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  const photoClip: CSSProperties = {
    clipPath: `polygon(0 0, ${cutTop}% 0, ${cutBottom}% 100%, 0 100%)`,
  };
  const bandClip: CSSProperties = {
    clipPath: `polygon(${cutTop}% 0, ${cutTop + band}% 0, ${cutBottom + band}% 100%, ${cutBottom}% 100%)`,
  };
  return (
    <div data-reveal="soft" className={cx('relative overflow-hidden', className)}>
      <div className="absolute inset-0" style={photoClip}>
        <Image
          src={image.src}
          alt={image.alt}
          fill
          priority={priority}
          placeholder="blur"
          sizes={sizes}
          className="object-cover"
          style={{ objectPosition }}
        />
      </div>
      <div
        aria-hidden
        className="absolute inset-0 bg-gradient-to-b from-brand-500/90 via-brand-700 to-brand-800"
        style={bandClip}
      />
    </div>
  );
}
