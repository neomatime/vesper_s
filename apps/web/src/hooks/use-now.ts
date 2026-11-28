'use client';

import { useMemo, useSyncExternalStore } from 'react';

/**
 * Shared clock for time-dependent UI (SLA countdowns, "due today"). Ticks once a minute.
 * Reading the time through an external store keeps component renders pure.
 */
let current = 0;
const listeners = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | undefined;

function subscribe(listener: () => void) {
  listeners.add(listener);
  timer ??= setInterval(() => {
    current = Date.now();
    listeners.forEach((l) => l());
  }, 60_000);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && timer) {
      clearInterval(timer);
      timer = undefined;
    }
  };
}

function getSnapshot() {
  if (!current) current = Date.now();
  return current;
}

export function useNow(): Date {
  const ms = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  return useMemo(() => new Date(ms), [ms]);
}
