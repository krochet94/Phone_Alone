// The shared portfolio demo accounts (their logins are public). The API flags
// them with `user.demo` / `user.demoAdmin` and refuses changes; these helpers
// keep the UI in step.
export const DEMO_EMAIL = (import.meta.env.VITE_DEMO_EMAIL || "demo@phonealone.test").toLowerCase();
export const DEMO_ADMIN_EMAIL = (import.meta.env.VITE_DEMO_ADMIN_EMAIL || "demo-admin@phonealone.test").toLowerCase();
export const DEMO_LOCKED = "Demo account: profile changes are off";
export const DEMO_ADMIN_LOCKED = "Demo admin is read-only: changes are off";
export const DEMO_REVIEWS = "Demo account: your review is saved privately and cleared within the hour.";

const clean = (email) => String(email || "").trim().toLowerCase();
export const isDemoEmail = (email) => [DEMO_EMAIL, DEMO_ADMIN_EMAIL].includes(clean(email));
