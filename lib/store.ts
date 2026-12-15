"use client";

import { useSyncExternalStore } from "react";

import { dayKey } from "./date";
import { sanitizeState, type AppState } from "./state";

export const STORAGE_KEY = "glow-up:v1";

export type StoreError = "unavailable" | "corrupt" | null;

export interface StoreState {
  value: AppState | null;
  error: StoreError;
}

let state: StoreState | undefined;
const listeners = new Set<() => void>();

function read(): StoreState {
  let raw: string | null;
  try {
    raw = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return { value: null, error: "unavailable" };
  }
  if (raw === null) return { value: null, error: null };
  try {
    const value = sanitizeState(JSON.parse(raw));
    return value ? { value, error: null } : { value: null, error: "corrupt" };
  } catch {
    return { value: null, error: "corrupt" };
  }
}

function emit() {
  listeners.forEach((l) => l());
}

function onStorage(e: StorageEvent) {
  if (e.key === STORAGE_KEY || e.key === null) {
    state = read();
    emit();
  }
}

/** localStorage에 저장한다. 실패해도(프라이빗 모드 등) 메모리에는 남는다. */
export function saveState(value: AppState | null) {
  let error: StoreError = null;
  try {
    if (value === null) window.localStorage.removeItem(STORAGE_KEY);
    else window.localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
  } catch {
    error = "unavailable";
  }
  state = { value, error };
  if (value) document.documentElement.dataset.theme = value.theme;
  else document.documentElement.dataset.theme = "dawn";
  emit();
}

export function updateState(fn: (s: AppState) => AppState) {
  const cur = (state ??= read()).value;
  if (!cur) return;
  const next = fn(cur);
  if (next !== cur) saveState(next);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("storage", onStorage);
  };
}

/** 서버/하이드레이션 중에는 null */
export function useAppState(): StoreState | null {
  return useSyncExternalStore(subscribe, () => (state ??= read()), () => null);
}

/* ---------- 오늘 날짜 (자정이 지나면 바뀜) ---------- */

let today = "";
const dayListeners = new Set<() => void>();
let dayTimer: ReturnType<typeof setInterval> | null = null;

function refreshDay() {
  const next = dayKey(new Date());
  if (next !== today) {
    today = next;
    dayListeners.forEach((l) => l());
  }
}

function subscribeDay(listener: () => void) {
  dayListeners.add(listener);
  if (dayListeners.size === 1) {
    dayTimer = setInterval(refreshDay, 30_000);
    document.addEventListener("visibilitychange", refreshDay);
  }
  return () => {
    dayListeners.delete(listener);
    if (dayListeners.size === 0) {
      if (dayTimer) clearInterval(dayTimer);
      dayTimer = null;
      document.removeEventListener("visibilitychange", refreshDay);
    }
  };
}

export function useToday(): string {
  return useSyncExternalStore(
    subscribeDay,
    () => (today ||= dayKey(new Date())),
    () => "",
  );
}
