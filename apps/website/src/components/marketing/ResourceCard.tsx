import { cx } from '@vesper-s/ui-web';
import { ArrowRight, Download, FileText, Newspaper } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { images } from '@/lib/images';
import { isPublished, type Resource } from '@/content/resources';

const categoryLabel: Record<Resource['category'], string> = {
  article: 'Article',
  video: 'Video',
  guide: 'Guide',
  template: 'Template',
  'product-update': 'Product update',
};

/**
 * Row-style resource entry. Published resources link to their content (or download);
 * planned resources show "Coming soon" and expose no link or download control.
 */
export function ResourceCard({ resource, className }: { resource: Resource; className?: string }) {
  const Icon = resource.category === 'template' ? FileText : Newspaper;
  const published = isPublished(resource);
  const isDownload = published && resource.file;

  return (
    <article className={cx('relative flex items-center gap-5 py-5', className)}>
      {resource.thumbnail ? (
        <span className="relative h-[72px] w-[128px] shrink-0 overflow-hidden rounded-md bg-mineral-100">
          <Image
            src={images[resource.thumbnail].src}
            alt=""
            fill
            sizes="128px"
            className="object-cover"
          />
        </span>
      ) : (
        <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-accent-surface text-brand-700">
          <Icon aria-hidden size={26} strokeWidth={1.5} />
        </span>
      )}
      <div className="min-w-0 flex-1">
        <h3 className="text-[1.05rem] font-medium leading-snug text-charcoal-900">
          {published ? (
            <Link
              href={resource.href}
              className="after:absolute after:inset-0 hover:text-brand-700"
            >
              {resource.title}
            </Link>
          ) : (
            resource.title
          )}
        </h3>
        <p className="mt-1 text-sm text-charcoal-600">
          {categoryLabel[resource.category]}
          {isDownload ? ` · ${resource.file!.format} · ${resource.file!.sizeLabel}` : null}
          {published ? ` · ${resource.publishedAt}` : null}
        </p>
      </div>
      {published ? (
        isDownload ? (
          <Download aria-hidden className="shrink-0 text-brand-700" size={20} />
        ) : (
          <ArrowRight aria-hidden className="shrink-0 text-brand-700" size={22} strokeWidth={1.5} />
        )
      ) : (
        <span className="shrink-0 rounded-full bg-mineral-100 px-3 py-1 text-xs font-medium text-charcoal-600">
          Coming soon
        </span>
      )}
    </article>
  );
}
