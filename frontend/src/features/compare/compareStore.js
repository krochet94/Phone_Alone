import { useSyncExternalStore } from "react";

// Up to three phones picked for side-by-side comparison, kept in this browser
// (localStorage) so the pick survives page changes and reloads.
export const MAX_COMPARE = 3;
const KEY = "compare";
const listeners = new Set();

const read = () => {
  try {
    const ids = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(ids) ? ids.slice(0, MAX_COMPARE) : [];
  } catch {
    return [];
  }
};

let ids = read();
const write = (next) => {
  ids = next;
  localStorage.setItem(KEY, JSON.stringify(next));
  listeners.forEach((l) => l());
};

export const compareIds = () => ids;
export const isFull = () => ids.length >= MAX_COMPARE;

// Returns false when the list is full and the phone was not added.
export function toggleCompare(id) {
  if (ids.includes(id)) {
    write(ids.filter((x) => x !== id));
    return true;
  }
  if (isFull()) return false;
  write([...ids, id]);
  return true;
}

export const removeCompare = (id) => write(ids.filter((x) => x !== id));
export const clearCompare = () => write([]);
export const reloadCompare = () => write(read());

const subscribe = (l) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export const useCompareIds = () => useSyncExternalStore(subscribe, compareIds, compareIds);
