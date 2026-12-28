import { DEMO_ADMIN_EMAIL, DEMO_EMAIL } from "../../lib/demo";

// One-click demo logins. The password is the public demo password, set as
// VITE_DEMO_PASSWORD; with none set the buttons stay hidden. Remove the
// buttons (and the variable) before real payments go live.
export const demoPassword = () => import.meta.env.VITE_DEMO_PASSWORD || "";
export const demoLoginEnabled = () => Boolean(demoPassword());

export const DEMO_ACCOUNTS = [
  { key: "shopper", label: "Shopper demo", hint: "Orders, wishlist, reviews", email: DEMO_EMAIL },
  { key: "admin", label: "Admin demo", hint: "Read-only dashboard", email: DEMO_ADMIN_EMAIL },
];

export const CHECKLIST = [
  { key: "spin", label: "Turn a phone in 360°", to: "/product/google-pixel-9a" },
  { key: "compare", label: "Compare two phones", to: "/" },
  { key: "wishlist", label: "Save a phone to your wishlist", to: "/" },
  { key: "quiz", label: "Take the Find my phone quiz", to: "/find" },
  { key: "order", label: "Open an order's timeline", to: "/orders/me" },
];
