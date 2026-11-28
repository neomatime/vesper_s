import type { Metadata } from 'next';

/** Page metadata with matching canonical URL and Open Graph title/description. */
export function pageMetadata({
  title,
  description,
  path,
  absoluteTitle = false,
  index = true,
}: {
  title: string;
  description: string;
  path: string;
  absoluteTitle?: boolean;
  index?: boolean;
}): Metadata {
  const fullTitle = absoluteTitle ? title : `${title} · VESPER S`;
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: { title: fullTitle, description, url: path },
    ...(index ? {} : { robots: { index: false } }),
  };
}
