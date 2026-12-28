import { useEffect, useSyncExternalStore } from "react";
import { useSelector } from "react-redux";
import { isAdmin } from "./roles";

// Which showcase features this browser has tried (for the demo checklist),
// kept per role so the shopper's ticks never show up in the admin list (F-009).
// Features mark themselves here; only the checklist reads it.
const KEYS = { shopper: "triedFeatures", admin: "triedFeatures:admin" };
const listeners = new Set();

const read = (scope) => {
  try {
    const list = JSON.parse(localStorage.getItem(KEYS[scope]));
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
};

let tried = { shopper: read("shopper"), admin: read("admin") };
const notify = () => listeners.forEach((l) => l());

export const scopeOf = (user) => (isAdmin(user) ? "admin" : "shopper");

export function markTried(key, scope = "shopper") {
  if (tried[scope].includes(key)) return;
  tried = { ...tried, [scope]: [...tried[scope], key] };
  localStorage.setItem(KEYS[scope], JSON.stringify(tried[scope]));
  notify();
}

export const resetTried = () => {
  tried = { shopper: [], admin: [] };
  Object.values(KEYS).forEach((k) => localStorage.removeItem(k));
  notify();
};

const subscribe = (l) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export const useTried = (scope = "shopper") => {
  const all = useSyncExternalStore(subscribe, () => tried, () => tried);
  return all[scope];
};

// Marks `key` for the signed-in role once the component mounts (and `when`
// is true). Waits until the user has loaded so an admin's reload counts as admin.
export function useMarkTried(key, when = true) {
  const scope = useSelector((state) => scopeOf(state.auth.user));
  const ready = useSelector((state) => state.auth.loading === false);
  useEffect(() => {
    if (when && ready) markTried(key, scope);
  }, [key, when, ready, scope]);
}
