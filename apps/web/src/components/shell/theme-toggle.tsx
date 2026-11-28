'use client';

import { Moon, Sun } from 'lucide-react';
import { useSyncExternalStore } from 'react';

/**
 * Light / dark mode. The choice is stored per browser; without one, the system preference
 * applies. The `dark` class is set before first paint by the inline script in the root
 * layout (see THEME_SCRIPT), so there is no flash of the wrong theme.
 */
export const THEME_KEY = 'vesper-s:theme';

export const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem('${THEME_KEY}');var d=t?t==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;document.documentElement.classList.toggle('dark',d);}catch(e){}})();`;

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const isDark = () => document.documentElement.classList.contains('dark');

function setTheme(dark: boolean) {
  document.documentElement.classList.toggle('dark', dark);
  try {
    window.localStorage.setItem(THEME_KEY, dark ? 'dark' : 'light');
  } catch {
    // Storage unavailable: the theme still applies for this page view.
  }
  listeners.forEach((l) => l());
}

export function ThemeToggle() {
  const dark = useSyncExternalStore(subscribe, isDark, () => false);
  const label = dark ? 'Switch to light mode' : 'Switch to dark mode';
  return (
    <button
      type="button"
      onClick={() => setTheme(!dark)}
      aria-label={label}
      aria-pressed={dark}
      title={label}
      className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-charcoal-800 transition-colors duration-150 hover:bg-mineral-50"
    >
      {dark ? <Sun aria-hidden size={19} strokeWidth={1.6} /> : <Moon aria-hidden size={19} strokeWidth={1.6} />}
    </button>
  );
}
