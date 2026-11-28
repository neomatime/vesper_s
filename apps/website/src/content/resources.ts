/**
 * Resource library content. Only items with `status: 'published'` AND a real `href` are
 * shown as readable/downloadable. Everything below is PLANNED: titles from the approved
 * design whose content has not been written yet. They render as "Coming soon" with no link
 * or download button. Publish an item by adding its content, its `href` and (for downloads)
 * its file details, then setting `status: 'published'`.
 */

import type { ImageKey } from '@/lib/images';

export type ResourceCategory = 'article' | 'video' | 'guide' | 'template' | 'product-update';

interface BaseResource {
  id: string;
  category: ResourceCategory;
  title: string;
  summary: string;
  /** Optional thumbnail from the website image library (src/lib/images.ts). */
  thumbnail?: ImageKey;
}

export interface PublishedResource extends BaseResource {
  status: 'published';
  href: string;
  publishedAt: string;
  /** Present for downloadable templates. */
  file?: { format: 'PDF' | 'XLSX' | 'DOCX'; sizeLabel: string };
}

export interface PlannedResource extends BaseResource {
  status: 'planned';
}

export type Resource = PublishedResource | PlannedResource;

export const resourceCategories: Array<{
  id: ResourceCategory;
  label: string;
  description: string;
}> = [
  { id: 'article', label: 'Articles', description: 'Insights and best practices' },
  { id: 'video', label: 'Videos', description: 'Product walkthroughs' },
  { id: 'guide', label: 'Guides', description: 'Step-by-step resources' },
  { id: 'template', label: 'Templates', description: 'Ready-to-use documents' },
  { id: 'product-update', label: 'Product Updates', description: "What's new in VESPER S" },
];

export const featuredResource: Resource = {
  id: 'efficient-mining-service-operation',
  category: 'guide',
  status: 'planned',
  title: 'How to run a more efficient mining service operation.',
  summary:
    'A practical guide to improving job turnaround, team productivity and equipment availability.',
};

export const resources: Resource[] = [
  {
    id: 'reduce-equipment-downtime',
    category: 'article',
    thumbnail: 'technicianMachinery',
    status: 'planned',
    title: '5 ways to reduce equipment downtime for your clients.',
    summary: 'Practical maintenance and response habits that keep client equipment running.',
  },
  {
    id: 'high-performing-field-teams',
    category: 'article',
    thumbnail: 'workerTruckWide',
    status: 'planned',
    title: 'Building high-performing field teams in the mining sector.',
    summary: 'Structuring, scheduling and supporting technicians on remote sites.',
  },
  {
    id: 'digital-job-workflow',
    category: 'article',
    thumbnail: 'serviceVehicleDiagonal',
    status: 'planned',
    title: 'The benefits of a digital job and service workflow.',
    summary: 'Moving from paper job cards to a connected request-to-invoice workflow.',
  },
  {
    id: 'service-work-order-template',
    category: 'template',
    status: 'planned',
    title: 'Service Work Order Template',
    summary: 'A structured work order for planned and breakdown service work.',
  },
  {
    id: 'equipment-maintenance-checklist',
    category: 'template',
    status: 'planned',
    title: 'Equipment Maintenance Checklist',
    summary: 'A repeatable checklist for routine equipment servicing.',
  },
  {
    id: 'technician-field-report-template',
    category: 'template',
    status: 'planned',
    title: 'Technician Field Report Template',
    summary: 'Capture work done, parts used and findings on site.',
  },
];

export const isPublished = (resource: Resource): resource is PublishedResource =>
  resource.status === 'published';
