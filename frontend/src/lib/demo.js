// The shared portfolio demo account (its login is public). The API flags it
// with `user.demo` and refuses changes; these helpers keep the UI in step.
export const DEMO_EMAIL = (import.meta.env.VITE_DEMO_EMAIL || "demo@phonealone.test").toLowerCase();
export const DEMO_LOCKED = "Demo account: profile changes are off";
export const DEMO_REVIEWS = "Demo account: your review is saved privately and cleared within the hour.";

export const isDemoEmail = (email) => String(email || "").trim().toLowerCase() === DEMO_EMAIL;
