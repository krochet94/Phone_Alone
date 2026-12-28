# Status: Phone_Alone demo revamp (updated 2026-12-28, night)

`origin/main` = `revamp` (pushed 2026-12-28) and **deployed to prod** the same day: https://phonealone.web.app. Prod seed refreshed (24 phones, 11 old removed, 20 sample orders). Demo password secret `DEMO_PASSWORD` = public `demo12345` (Carl set it); `DEMO_ADMIN_UID=demo-admin` live (demo admin created); `VITE_DEMO_PASSWORD` set in `frontend/.env.production.local`, so the one-click demo buttons are live. PhoneAlone is Carl's main employer showcase: lean rich and polished.

## Revamp: all planned phases built (approved by Carl 2026-12-28)
- P1–P3 `c3ae967` `9df1126` `9857901`: lived-in demo data (slug ids, upsert seed, sample reviews/orders), 24-phone catalog, studio scene.
- `40ff8fa` render, `4a32ecb` avatars, `6b5d271` P4 orders/profile, `7cf5a02` read-only demo admin, `91da7d8` 360 strips, `ee50aa0` compare + `/products/summary` + wishlist API.
- `1aa0952` wishlist UI: hearts on cards and product page (optimistic, guests get a login toast), header count, `/wishlist` with move to cart.
- `0f1d864` Find my phone `/find`: 4 questions, `features/quiz/score.js`, top 3 with reasons, shareable URL.
- `ef77cda` 360 viewer (`features/spin/`): dialog, drag/arrow keys, strip loads on open, seeded phones only.
- `eaff2f1` P5a catalog: sort (`?sort=` in API), presets, battery + foldable filters (API), badges, skeletons; Home split into `components/catalog/`.
- `4df5578` P5b product page: grouped specs, rating bars, related phones, cart toast, room-colour cart thumbnails; ProductDetails split.
- `1e4d44e` P6 admin: KPIs, SVG monthly revenue chart (+ hidden table), statuses, low stock; `SpecFields` with optional specs in both product forms.
- `04aed03` P7: one-click demo login (only when `VITE_DEMO_PASSWORD` is set; dev has it, prod build does not), demo chip + checklist (`lib/tried.js`), welcome tour, 404 page, README (demo admin, demo buttons).
- Tests: API 60/60, frontend 102/102, lint + build clean.

## Post-launch fixes (2026-12-28, pushed to main and deployed to prod)
- `c5b5430`: tablet/phone layout (product picture slid over title: leftover sticky `top`; header search squeezed below xl), store `useConfirm` dialog (`components/layouts/ConfirmDialog.jsx`) replaces all `window.confirm`, cart `refreshCart()` drops removed phones, checkout skips login when signed in (`lib/redirect.js`).
- Admin storefront is view-only (Carl's choice): `lib/roles.js`, `CustomerRoute` (shopper pages -> `/dashboard`), `AccountMenu` admin links, `AdminProductBox`, admin demo checklist; API `customerOnly` guard (403 on checkout, own orders, wishlist, reviews, saved address). Tests: API 62/62, frontend 112/112. QA Q13.

## Next up
1. Codex: QA queue Q11–Q12 (local), then section 8 on the live site.
2. Carl: update the portfolio's demo-login entry to `demo12345` (shopper) and mention the admin demo.

## Possible follow-ups (not started)
- `App.css` is ~1,450 lines (pre-existing, over the 300 rule): split by area. `UpdateProduct.jsx` 263 lines.
- Wishlist route has no per-user rate limit beyond the global one.

## QA
- No open findings. Queue: Q7–Q12 (Q11 = 9.7–9.8, Q12 = 9.9–9.13). Owner-only: 3.7, 6.4, 7.3, 7.4, 8.3.

## Blockers / waiting on owner
- Stripe test keys. Rotate the leaked MongoDB Atlas user and PayPal sandbox secret (still in public git history; most urgent). History rewrite: Carl's call.
- `firebase-tools` 16 needs Java 25 (CI + local) first.

## Decisions to remember
- Demo lock stays: profile changes 403, demo reviews hidden and uncounted, hourly reset. Sample data survives because the reset rewrites it.
- Remove the portfolio demo-login entry, the one-click demo buttons and `VITE_DEMO_PASSWORD` before Stripe goes live.
- All-Firebase on Blaze; deploy with `--project prod`; tests/emulators pin `demo-phone-alone`. Cost guards stay: rate limits, maxInstances 3, $10 kill switch. Never create prod accounts with passwords Claude picks.
- The API owns the brand list (`BRANDS` in `functions/src/lib/validate.js`). Ratings 0–5, prices via `formatPrice`. Foldable = name matches fold/flip/razr (frontend `lib/specs.js` and API `productQuery.js`).
- On Windows, don't give two files in one folder names that differ only by case/extension (`catalogFilters.js` vs `CatalogFilters.jsx` broke imports).
- Room label text: white or ink by 4.5:1 on `room.floor` (`textOn` in `lib/room.js`).
- localhost:5173 may be Venzync's; never clear its localStorage. If ports 8080/9099 are taken by another project's emulators, don't stop them.
- Backup branch `backup/pre-rewrite-2026-12-25` can be deleted once Carl is happy.
