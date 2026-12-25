"use client";
/** One small store over localStorage. Components read it with useApp(selector). */
import { useCallback, useSyncExternalStore } from "react";
import { cleanState, EMPTY_STATE, STORAGE_KEY, type AppState } from "./state";
import { toDay } from "./dates";
import { completeMatching, type PlanTask } from "./plan";
import type { Attempt } from "./types";

let state: AppState = EMPTY_STATE;
let loaded = false;
/** False when the browser refused to save (private mode or storage full). */
let saveOk = true;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) state = cleanState(JSON.parse(raw));
  } catch {
    state = EMPTY_STATE;
  }
  window.addEventListener("storage", (e) => {
    if (e.key !== STORAGE_KEY && e.key !== null) return;
    try {
      state = e.newValue ? cleanState(JSON.parse(e.newValue)) : EMPTY_STATE;
      emit();
    } catch {
      /* another tab wrote something unreadable: keep what we have */
    }
  });
}

export function getState(): AppState {
  load();
  return state;
}

export function setState(update: (s: AppState) => AppState) {
  load();
  const next = update(state);
  if (next === state) return;
  state = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    saveOk = true;
  } catch {
    saveOk = false;
  }
  emit();
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export function useApp<T>(select: (s: AppState) => T): T {
  return useSyncExternalStore(
    subscribe,
    () => select(getState()),
    () => select(EMPTY_STATE),
  );
}

export function useSaveOk(): boolean {
  return useSyncExternalStore(subscribe, () => saveOk, () => true);
}

const noop = () => () => {};
/** False on the server and during hydration, true afterwards. */
export function useReady(): boolean {
  return useSyncExternalStore(noop, () => true, () => false);
}

/** Today's date, or null before hydration. Refreshes when the tab is shown again. */
export function useToday(): string | null {
  const sub = useCallback((l: () => void) => {
    const t = window.setInterval(l, 60_000);
    document.addEventListener("visibilitychange", l);
    return () => {
      window.clearInterval(t);
      document.removeEventListener("visibilitychange", l);
    };
  }, []);
  return useSyncExternalStore(sub, () => toDay(Date.now()), () => null);
}

export const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

export function touchDay(s: AppState): AppState {
  const today = toDay(Date.now());
  return s.activeDays.includes(today) ? s : { ...s, activeDays: [...s.activeDays, today].sort() };
}

/** Tick a matching task in today's plan and count today for the streak. */
export function recordWork(s: AppState, match: (t: PlanTask) => boolean): AppState {
  const next = touchDay(s);
  if (!next.plan) return next;
  const plan = completeMatching(next.plan, toDay(Date.now()), match);
  return plan === next.plan ? next : { ...next, plan };
}

export function saveAttempts(attempts: Attempt[], opts: { draftKey?: string; fullSet?: boolean } = {}) {
  setState((s) => {
    const drafts = { ...s.drafts };
    if (opts.draftKey) delete drafts[opts.draftKey];
    let next: AppState = { ...s, attempts: [...s.attempts, ...attempts], drafts };
    if (opts.fullSet) {
      const before = next.plan;
      next = recordWork(next, (t) => t.kind === "full-set");
      if (next.plan !== before) return next;
    }
    for (const a of attempts) next = recordWork(next, (t) => t.kind === "practice" && t.type === a.type);
    return next;
  });
}
