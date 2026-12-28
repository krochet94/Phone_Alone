# Status: Phone_Alone (updated 2026-12-28, night)

`origin/main` = `revamp` and **deployed to prod**: https://phonealone.web.app (last deploy: hosting, after `d7308e2`). Demo logins are public: shopper `demo@phonealone.test`, read-only admin `demo-admin` (DEMO_ADMIN_UID), both `demo12345`; one-click demo buttons live (`VITE_DEMO_PASSWORD` in `frontend/.env.production.local`). PhoneAlone is Carl's main employer showcase: lean rich and polished.

## Done recently
- Revamp P1–P7 (24-phone rooms catalog, lived-in demo data, wishlist, compare, quiz, 360, admin dashboard, demo chip/tour): see git log up to `05d3101`.
- `c5b5430` post-launch fixes from Carl's review:
  - Layout: product picture slid over title below 992px (leftover sticky `top`), header search squeezed below xl (now own row), white "Sort by", `.page-narrow` follows container widths.
  - `useConfirm` dialog (`components/layouts/ConfirmDialog.jsx`) replaces every `window.confirm` (cart + 4 admin lists).
  - Cart `refreshCart()` (`actions/cartActions.jsx`) drops phones gone from the catalog; checkout goes straight to `/shipping` when signed in; `lib/redirect.js` `safeRedirect`.
  - Admin storefront view-only (Carl's choice): `lib/roles.js`, `route/CustomerRoute.jsx` (shopper pages -> `/dashboard`, `/order/:id` -> `/admin/order/:id`), `layouts/AccountMenu.jsx` admin links, `product/AdminProductBox.jsx`, admin demo checklist (`ADMIN_CHECKLIST`), no hearts/tour/wishlist sync for admins, login lands admins on `/dashboard`.
  - API `customerOnly` (`functions/src/middleware/auth.js`): 403 for admins on payment, order/new, orders/me, `/me/wishlist`, PUT review, `/me/shipping`, `/me/reviews`.
- `07e17af` hosting headers: pages `no-cache`, `/assets/**` immutable (verified live). Fixes "old version after deploy".
- Tests: API 62/62, frontend 112/112, lint + build clean.

## In progress
- Nothing uncommitted. Carl has more errors/concerns about the live site: ask him for the next one, diagnose from code/logs/tests before changing anything, then fix + test. Push/deploy only when he says so.

## Next up
1. Carl's next live-site issue (ask one at a time; short numbered replies with time estimates).
2. Codex: QA queue Q11–Q14.
3. Carl: update the portfolio's demo-login entry to `demo12345` and mention the admin demo.

## Possible follow-ups (not started)
- `App.css` ~1,460 lines (pre-existing, over the 300 rule): split by area. `UpdateProduct.jsx` ~265 lines.
- Admin can still reach `/me/update` and `/password/update` (not linked; kept for the real admin).
- Wishlist route has no per-user rate limit beyond the global one.

## QA
- No open findings. Queue todo: Q7–Q14 (Q13 = 9.14–9.17 post-launch fixes, Q14 = 9.18 cache headers on live). Owner-only: 3.7, 6.4, 7.3, 7.4, 8.3.

## Blockers / waiting on owner
- Stripe test keys. Rotate the leaked MongoDB Atlas user and PayPal sandbox secret (still in public git history; most urgent). History rewrite: Carl's call.
- `firebase-tools` 16 needs Java 25 (CI + local) first.

## Decisions to remember
- Admins browse the storefront view-only: no cart, wishlist, reviews, checkout or shopper pages (UI and API). Compare stays (local only).
- Demo lock stays: profile changes 403, demo reviews hidden and uncounted, hourly reset; demo admin writes 403 in `authenticate`.
- Remove the portfolio demo-login entry, the one-click demo buttons and `VITE_DEMO_PASSWORD` before Stripe goes live.
- All-Firebase on Blaze; deploy with `--project prod` (`--only hosting` for frontend/headers only); tests/emulators pin `demo-phone-alone`. Cost guards stay: rate limits, maxInstances 3, $10 kill switch. Never create prod accounts with passwords Claude picks.
- `npm test` needs 8080/9099 free: stop only emulators you started (an orphaned java.exe Firestore emulator can survive stopping the task).
- Auth store default `user` is `{}` (truthy): use `isAuthenticated` for "signed in".
- The API owns the brand list (`BRANDS` in `functions/src/lib/validate.js`). Ratings 0–5, prices via `formatPrice`. Foldable = name matches fold/flip/razr.
- On Windows, don't give two files in one folder names that differ only by case/extension.
- localhost:5173 may be Venzync's; never clear its localStorage.
- Backup branch `backup/pre-rewrite-2026-12-25` can be deleted once Carl is happy.
