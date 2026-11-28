'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';

/** Motion tokens mirrored from app/motion.css for script-driven reveals. */
const EASE_OUT = 'cubic-bezier(0.22, 1, 0.36, 1)';
const REVEAL_MS = 520;
const STAGGER_MS = 70;
const fadeUp: Keyframe[] = [
  { opacity: 0, transform: 'translate3d(0, 16px, 0)' },
  { opacity: 1, transform: 'none' },
];
const fadeIn: Keyframe[] = [{ opacity: 0 }, { opacity: 1 }];
const softScale: Keyframe[] = [{ transform: 'scale(1.03)' }, { transform: 'none' }];

/** Elements already revealed (survives re-renders and cached routes). */
const revealed = new WeakSet<Element>();

function reveal(el: Element) {
  if (revealed.has(el)) return;
  revealed.add(el);
  const options: KeyframeAnimationOptions = { duration: REVEAL_MS, easing: EASE_OUT, fill: 'both' };

  if (el.hasAttribute('data-reveal-stagger')) {
    Array.from(el.children).forEach((child, index) =>
      child.animate(fadeUp, { ...options, delay: Math.min(index, 5) * STAGGER_MS }),
    );
    return;
  }
  if (el.getAttribute('data-reveal') === 'soft') {
    el.animate(fadeIn, options);
    el.querySelectorAll('img').forEach((img) =>
      img.animate(softScale, { ...options, duration: REVEAL_MS + 300 }),
    );
    return;
  }
  el.animate(fadeUp, options);
}

/**
 * Site-wide motion behaviour (renders nothing).
 *
 * Scroll reveals: `[data-reveal]` / `[data-reveal-stagger]` elements start hidden via CSS
 * (motion.css) and are animated in with the Web Animations API the first time they enter
 * the viewport — never again. Using animations instead of DOM attributes keeps the
 * server-rendered markup untouched, so React hydration is never disturbed.
 *
 * Route focus: after client-side navigation, focus moves to the visible `#main` so
 * keyboard and screen-reader users start at the new content (Next.js handles scroll).
 */
export function MotionController() {
  const pathname = usePathname();
  const firstRender = useRef(true);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return; // Content is never hidden for reduced motion (see motion.css).

    const targets = Array.from(
      document.querySelectorAll('[data-reveal], [data-reveal-stagger]'),
    ).filter((el) => !revealed.has(el));

    if (!('IntersectionObserver' in window)) {
      targets.forEach(reveal);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            reveal(entry.target);
            observer.unobserve(entry.target);
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
    );
    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [pathname]);

  useEffect(() => {
    // Browsers abort a view transition if the tab is hidden mid-navigation. Navigation
    // still completes; only this specific, harmless abort is silenced so it doesn't
    // surface as an uncaught error (or noise in future error monitoring).
    const onError = (event: ErrorEvent) => {
      const error = event.error as { name?: string; message?: string } | undefined;
      if (
        error?.name === 'InvalidStateError' &&
        /Transition was aborted/.test(error.message ?? '')
      ) {
        event.preventDefault();
      }
    };
    window.addEventListener('error', onError);
    return () => window.removeEventListener('error', onError);
  }, []);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    // Next.js keeps recently visited routes mounted but hidden (display: none) for instant
    // back/forward, so pick the visible #main.
    const main = Array.from(document.querySelectorAll<HTMLElement>('#main')).find(
      (el) => el.getClientRects().length > 0,
    );
    main?.focus({ preventScroll: true });
  }, [pathname]);

  return null;
}
