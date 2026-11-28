import { PageContainer } from '../layout/PageContainer';

/** Placeholder for legal documents awaiting drafting and legal approval. */
export function LegalPending({ title, scope }: { title: string; scope: string }) {
  return (
    <PageContainer className="max-w-3xl pb-24 pt-36">
      <p className="eyebrow">Legal</p>
      <h1 className="mt-3 text-4xl text-charcoal-900">{title}</h1>
      <div className="mt-8 rounded-lg border border-dashed border-charcoal-300 bg-mineral-50 p-6 text-charcoal-700">
        <p className="font-medium text-charcoal-900">This document is being prepared.</p>
        <p className="mt-2">
          The VESPER S {title} will be published here before accounts open. It will cover {scope}.
        </p>
      </div>
    </PageContainer>
  );
}
