import { Logo } from '@/components/layout/Logo';
import { ButtonLink } from '@/components/marketing/ButtonLink';

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 px-6 text-center">
      <Logo showTagline={false} />
      <h1 className="text-4xl text-charcoal-900">Page not found</h1>
      <p className="max-w-md text-charcoal-600">
        The page you were looking for doesn&apos;t exist or has moved.
      </p>
      <ButtonLink href="/" icon="arrow">
        Back to the homepage
      </ButtonLink>
    </main>
  );
}
