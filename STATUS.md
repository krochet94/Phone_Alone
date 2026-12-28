# Status: Phone_Alone (updated 2026-12-28, QA Q20–Q22 passed, hosting b136cd4 live, pushed)

Prod = `44eb45f` (https://phonealone.web.app, deployed 2026-12-28: hosting + functions + rules; `main` = `revamp`). Admin redesign phases 1–5 are live. Demo logins are public: shopper `demo@phonealone.test`, read-only admin `demo-admin` (DEMO_ADMIN_UID), both `demo12345`; one-click demo buttons live (`VITE_DEMO_PASSWORD` in `frontend/.env.production.local`). PhoneAlone is Carl's main employer showcase: lean rich and polished.

## Done recently
- Revamp P1–P7 (24-phone rooms catalog, lived-in demo data, wishlist, compare, quiz, 360, admin dashboard, demo chip/tour): see git log up to `05d3101`.
- `c5b5430` post-launch fixes from Carl's review:
  - Layout: product picture slid over title below 992px (leftover sticky `top`), header search squeezed below xl (now own row), white "Sort by", `.page-narrow` follows container widths.
  - `useConfirm` dialog (`components/layouts/ConfirmDialog.jsx`) replaces every `window.confirm` (cart + 4 admin lists).
  - Cart `refreshCart()` (`actions/cartActions.jsx`) drops phones gone from the catalog; checkout goes straight to `/shipping` when signed in; `lib/redirect.js` `safeRedirect`.
  - Admin storefront view-only (Carl's choice): `lib/roles.js`, `route/CustomerRoute.jsx` (shopper pages -> `/dashboard`, `/order/:id` -> `/admin/order/:id`), `layouts/AccountMenu.jsx` admin links, `product/AdminProductBox.jsx`, admin demo checklist (`ADMIN_CHECKLIST`), no hearts/tour/wishlist sync for admins, login lands admins on `/dashboard`.
  - API `customerOnly` (`functions/src/middleware/auth.js`): 403 for admins on payment, order/new, orders/me, `/me/wishlist`, PUT review, `/me/shipping`, `/me/reviews`.
- `07e17af` hosting headers: pages `no-cache`, `/assets/**` immutable (verified live). Fixes "old version after deploy".
- `02e3853` admin redesign phase 1 (Carl's ask: no duplicate menus, livelier sidebar):
  - `admin/AdminLayout.jsx` is a layout route in `App.jsx` around all 9 admin pages (pages wrap content in `.admin-page`, no own sidebar column). It loads admin products + orders once; `Dashboard` only loads users.
  - `admin/Sidebar.jsx` + `adminNav.js` (items, `activeIndex`, `navBadges`, `useCollapsedNav` in localStorage `pa-admin-nav`) + `admin/admin.css`: sliding yellow highlight, icon tilt, badges (low stock, Processing orders, reviews <=2 stars), fold to icons, phone tab row below 768px. Icons are Font Awesome for now (phase 2 swaps them).
  - Admin account dropdown = "Signed in as admin" + Log out only; Products submenu replaced by a "New product" button on All Products.
- `5597244` admin redesign phase 2: Blender clay icons (`design/blender/admin_icons.py`, ~1 min on the GPU, `-- <key>` for one) as 9-frame strips in `public/images/admin/` (frame 0 idle, 1-8 hover loop, 55 KB total); `admin/ClayIcon.jsx` used by `Sidebar` and the New product button; reduced motion = idle frame.
- `06d9d7f` admin redesign phase 3: All Products table (`ProductList` + `ProductToolbar` + `ProductRow`, rules in `admin/productTable.js`, styles `productTable.css`): room-coloured picture, name+brand, price, stock bar (red + Low/Out via `lowStock`), rating, review count; search, brand, sort, low-stock switch; Edit / View in store / Reviews / Delete (`useConfirm`, reloads list). No own fetch (AdminLayout loads once). `ProductReviews` reads `?product=<id>` and loads it. Not eyeballed in a browser yet (Q17).
- `8a147b2` admin redesign phase 4: reviews feed. API `GET /admin/reviews` (adminOnly, one product read, `reviewFeed` in `lib/reviews.js`, demo reviews flagged). Reviews now have `createdAt` (PUT /review; sample + demo reviews get past dates, demo reset compares without dates). Page `ProductReviews` + `ReviewToolbar` (phone picker synced with `?product=`, search, sort) + `StarFilter` (average, 5-1 star bars that filter) + `ReviewCard`; rules in `admin/reviewFeed.js`, styles `reviewFeed.css`. Delete via `useConfirm`, then reloads feed + admin products (ratings, badge). Not eyeballed in a browser (Q18).
- `2c1a5d8` admin redesign phase 5 (no API change):
  - Orders: `OrderList` + `OrderToolbar` (status chips with counts, search, sort) + `OrderRow` (order #, customer, date, items, amount, `StatusChip`); shared `AdminTable` + `adminTable.css` (rows stack into labelled cards below 768px). Rules `orderTable.js`, `orderStatus.js`.
  - `ProcessOrder`: `StatusStepper` (dates from createdAt/shippedAt/deliveredAt), `OrderSummary`, "Mark as" forward-only buttons; reloads admin orders (badges). Styles `processOrder.css`.
  - Users: `UsersList` + `UserRow` (avatar, role chip incl. demo labels, join date, search, role filter, sort); rules `userTable.js`.
  - `ProductForm` shared by `NewProduct` / `UpdateProduct` (reuses `SpecFields`; values in `productFormValues.js`); lists reload after save. UpdateProduct 69 lines.
  - Not eyeballed in a browser (Q19). All Products still uses its own table markup (could move onto `AdminTable`).
- Tests: API 64/64 (unchanged), frontend 138/138, lint + build clean. QA 9.19 / Q15, 9.20 / Q16, 9.21 / Q17, 9.22 / Q18, 9.23 / Q19.

- QA by Claude (Codex was out of usage): Q7–Q13 + Q15 run, report `docs/qa/reports/QA-2026-12-28-claude-q7-q15.md` (`4666962`), 25 checks pass. Findings F-007 (checklist stale), F-008 (phone header), F-009 (demo checklist ticks shared per browser).
- `82d49cb` F-008 fix (header fits 375px), verified by Codex. Codex ran Q16–Q19 (reports in `docs/qa/reports/`): Q18, Q19 pass; Q17 found F-011.
- `a248fb2` F-011: admin products toolbar one control per row below 576px (Sort shows its whole label).
- `2132d1e` F-007: CHECKLIST matches the seed (`admin@`/`shopper@` on the emulators, 24 phones, 2.1 = Pixel 9a, 5.1/5.2 current dashboard/menu) + "writable admin" setup: Codex signs in as seeded local `admin@phonealone.test` / `admin12345` and deletes only its own `QA-TEST` records. AGENTS.md rule 2 says 24 phones.
- `7b8faa4` F-009 (Carl: per role): `lib/tried.js` keeps `triedFeatures` (shopper/guest) and `triedFeatures:admin`; `useMarkTried` waits for the user to load.
- `da0feea` F-011 again: products toolbar wraps by its own width (768px overflow). `6ec8fdd` `npm run qa:order` (emulators only: QA-TEST Processing order for shopper@) + F-007 1.4. `7d76629` F-010: admin icons WebP quality 80, all strips 6–9 KB.
- Frontend 139/139 (axe incl.), lint + build clean. Hosting deployed at `b136cd4` (live CSS + icon sizes checked). Functions and rules still `44eb45f` (no API change since). `main` = `revamp` = `origin/main` = `origin/revamp` (b136cd4).
- 7.4 (partly): `billingKillSwitch` logged "Budget check: 0 USD is under the 10 cap." on 2026-12-28, so the budget does reach the topic. (Budget API is disabled, so the budget itself could not be listed.)

## In progress
- Nothing. Codex QA Q20–Q22 passed (reports in `docs/qa/reports/`); Q23 (F-010 re-test) queued.

## Next up
1. Codex: Q23.
2. Carl: rotate the leaked MongoDB Atlas user and PayPal sandbox secret (most urgent).
3. Carl: portfolio demo-login entry → `demo12345` + mention the admin demo.
4. Carl: real-admin stock save on live (7.3 rest); Stripe test keys for 3.7. Claude ran 6.4, 8.3, 7.3 demo part, 7.4 logs on live 2026-12-29: all pass (`docs/qa/reports/QA-2026-12-29-claude-live-owner.md`).
5. Maybe: friendlier "payments off" text on `/payment` for visitors (now shows the env var names); hero says "check out with Stripe".

## Possible follow-ups (not started)
- `App.css` ~1,460 lines (pre-existing, over the 300 rule): split by area. 
- Admin can still reach `/me/update` and `/password/update` (not linked; kept for the real admin).
- Wishlist route has no per-user rate limit beyond the global one.

## QA
- Open: none. F-010 fixed (Q23 re-test). F-007, F-008, F-009, F-011 verified. Owner-only left: 3.7, 7.3 real-admin save.

## Blockers / waiting on owner
- Stripe test keys. Rotate the leaked MongoDB Atlas user and PayPal sandbox secret (still in public git history; most urgent). History rewrite: Carl's call.
- `firebase-tools` 16 needs Java 25 (CI + local) first.

## Decisions to remember
- Admins browse the storefront view-only: no cart, wishlist, reviews, checkout or shopper pages (UI and API). Compare stays (local only).
- Demo lock stays: profile changes 403, demo reviews hidden and uncounted, hourly reset; demo admin writes 403 in `authenticate`.
- Remove the portfolio demo-login entry, the one-click demo buttons and `VITE_DEMO_PASSWORD` before Stripe goes live.
- All-Firebase on Blaze; deploy with `--project prod` (`--only hosting` for frontend/headers only); tests/emulators pin `demo-phone-alone`. Cost guards stay: rate limits, maxInstances 3, $10 kill switch. Never create prod accounts with passwords Claude picks.
- `npm test` needs 8080/9099 free: stop only emulators you started (an orphaned java.exe Firestore emulator can survive stopping the task). If another project's emulators hold them, run the suite on spare ports with a temp copy of `firebase.json` (emulator ports 18080/19099/19199, hub 14400, logging 14500, ui off) via `firebase emulators:exec --config <copy>`, then delete the copy. Port 9151 (Firestore websocket) may be another project's: set `firestore.websocketPort` in the copy. A second Vite for this folder needs `--bypass-lock`.
- Auth store default `user` is `{}` (truthy): use `isAuthenticated` for "signed in".
- The API owns the brand list (`BRANDS` in `functions/src/lib/validate.js`). Ratings 0–5, prices via `formatPrice`. Foldable = name matches fold/flip/razr.
- On Windows, don't give two files in one folder names that differ only by case/extension.
- localhost:5173 may be Venzync's or PhoneAlone's own Vite (Carl's); never stop it or clear its localStorage. Vite refuses a second dev server for this project (command lock); reuse the running one.
- Backup branch `backup/pre-rewrite-2026-12-25` can be deleted once Carl is happy.
