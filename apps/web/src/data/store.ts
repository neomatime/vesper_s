'use client';

/**
 * Demonstration data store.
 *
 * A single immutable `Database` snapshot persisted to localStorage. Every write goes
 * through `commit()`, which clones the snapshot, applies the change, records an Activity
 * entry, persists and notifies subscribers. React reads it with `useSyncExternalStore`.
 *
 * This is the replaceable layer: when the API exposes these resources, `actions.ts` will
 * call `@vesper-s/api-client` instead of `commit()`, and the hooks below will read from a
 * query cache. Components only use `useDatabase()` and the functions in `actions.ts`.
 *
 * Nothing here is authoritative. Permissions checked in the browser are a usability aid
 * only; the API must enforce authorisation itself.
 */
import { useSyncExternalStore } from 'react';
import { createSeed, DATA_VERSION } from './seed';
import type { Activity, Database } from './types';

const STORAGE_KEY = 'vesper-s:demo:v1';

let state: Database | null = null;
let persistError: string | null = null;
const listeners = new Set<() => void>();

function load(): Database {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Database;
      if (parsed.version === DATA_VERSION) return parsed;
    }
  } catch {
    // Corrupt or inaccessible storage: fall back to fresh demo data below.
  }
  const seeded = createSeed(new Date());
  persist(seeded);
  return seeded;
}

function persist(next: Database) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    persistError = null;
  } catch (error) {
    persistError =
      error instanceof Error ? error.message : 'Browser storage is unavailable or full.';
  }
}

function emit() {
  listeners.forEach((listener) => listener());
}

function getSnapshot(): Database {
  if (!state) state = load();
  return state;
}

const getServerSnapshot = () => null;

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    // Keep multiple tabs of the demo in sync.
    if (event.key === STORAGE_KEY) {
      state = null;
      emit();
    }
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
}

/** Current database, or `null` during server render / hydration (render a skeleton). */
export function useDatabase(): Database | null {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function readDatabase(): Database {
  return getSnapshot();
}

export function getPersistError() {
  return persistError;
}

export function uid(prefix: string) {
  const random =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
  return `${prefix}_${random}`;
}

/** Allocates the next human reference (e.g. WO-2090) inside a commit recipe. */
export function nextRef(db: Database, prefix: string) {
  const next = (db.counters[prefix] ?? 1000) + 1;
  db.counters[prefix] = next;
  return `${prefix}-${next}`;
}

export type ActivityInput = Omit<Activity, 'id' | 'at' | 'userId'>;

/**
 * Applies a change. The recipe mutates a deep copy, so a thrown error leaves the stored
 * data untouched. Returns whatever the recipe returns.
 */
export function commit<T>(
  recipe: (draft: Database) => T,
  activity?: ActivityInput | ((result: T) => ActivityInput),
): T {
  const draft = structuredClone(getSnapshot());
  const result = recipe(draft);
  if (activity) {
    const entry = typeof activity === 'function' ? activity(result) : activity;
    draft.activity.unshift({
      id: uid('act'),
      at: new Date().toISOString(),
      userId: draft.currentUserId,
      ...entry,
    });
    draft.activity = draft.activity.slice(0, 1000);
  }
  state = draft;
  persist(draft);
  emit();
  return result;
}

/** Replaces everything with freshly generated demonstration data. */
export function resetDemoData() {
  const seeded = createSeed(new Date());
  state = seeded;
  persist(seeded);
  emit();
}
