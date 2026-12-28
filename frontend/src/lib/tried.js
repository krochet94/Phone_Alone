import { useEffect, useSyncExternalStore } from "react";

// Which showcase features this browser has tried (for the demo checklist).
// Features mark themselves here; only the checklist reads it.
const KEY = "triedFeatures";
const listeners = new Set();

const read = () => {
  try {
    const list = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
};

let tried = read();

export function markTried(key) {
  if (tried.includes(key)) return;
  tried = [...tried, key];
  localStorage.setItem(KEY, JSON.stringify(tried));
  listeners.forEach((l) => l());
}

export const resetTried = () => {
  tried = [];
  localStorage.removeItem(KEY);
  listeners.forEach((l) => l());
};

const subscribe = (l) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export const useTried = () => useSyncExternalStore(subscribe, () => tried, () => tried);

// Marks `key` once the component mounts (and `when` is true).
export function useMarkTried(key, when = true) {
  useEffect(() => {
    if (when) markTried(key);
  }, [key, when]);
}
