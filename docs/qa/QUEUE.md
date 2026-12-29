# QA queue

Codex: take the first `todo` line, set it to `running`, run its checks (`CHECKLIST.md`), then set `done → reports/<file>.md`. Re-test `fixed` findings before any line.
Claude: after building, add a line at the end of **Next** with the new/changed check IDs and the commit. Don't reorder lines Codex is running.

Format: `- [status] Q<n> · <checks> · built in <commit> · <note>`
Status: `todo` · `running` · `done → reports/…` · `blocked: <why>`

## Next

- [blocked: merged into Q4] Q1 · 1.1–1.6, 2.1–2.3, 3.1–3.6, 4.1–4.3, 5.1–5.4, 6.1–6.3 · built in 16d3b1f · portfolio pass: UI refresh, a11y, brands API, rating/country/session fixes.
- [blocked: merged into Q4] Q2 · 1.1–1.6, 2.1, 3.1, 6.1–6.3, 6.5, 6.6 · built in 80cab90 · rooms redesign: Blender renders, new layout, fonts, room colours, empty-cart room.
- [blocked: merged into Q4] Q3 · 7.1, 7.2 · built in 4d4abd9 · live deploy: CDN cache, per-IP rate limits, billing kill switch.
- [done → reports/QA-2026-12-25-full-regression.md] Q4 · full regression: 1.1–1.6, 2.1–2.3, 3.1–3.6, 4.1–4.3, 5.1–5.4, 6.1–6.3, 6.5, 6.6 on the emulators, then 7.1–7.2 on the live site (read-only: browse, add to cart, `curl -sI`; never log in, register, review, check out or burst requests there) · built in 4f2a0e0 · final pass before the portfolio. 4.1: try logout 3 times. Room images are local renders in `frontend/public/images/rooms/`: a broken one is a finding.
- [done → reports/QA-2026-12-25-q5-recheck.md] Q5 · re-test F-001–F-006, then 1.1, 2.1, 3.3, 3.5, 3.6, 5.1, 5.4 (now including the QA-TEST delete, allowed by rule 6), 6.1 at 375 × 812 on the emulators · built in ae695fa · Q4 fixes: mobile cart "+" (F-003), step bar on the payments-off page (F-005), checklist updated to the rooms design (F-001, F-002, F-004, F-006).
- [done → reports/QA-2026-12-25-q6-smoke.md] Q6 · 1.1, 2.1, 3.1, 4.1, 5.1 on the emulators, then 7.1 on the live site after the next Hosting deploy (read-only) · built in 5bbd568 · dependency patch/minor updates (axios, react-router, vite, firebase, Stripe SDKs) and removed the unused CRA manifest, its icons and old images: check no 404s in the console or network tab.
- [done → reports/QA-2026-12-28-claude-q7-q15.md] Q7 · 8.1, 8.2 on the emulators (setup at the top of section 8), then 4.1, 5.1 · built in 459bcea · portfolio demo account: locked profile, private reviews, hourly reset. 8.3 is Carl's after deploy.

- [done → reports/QA-2026-12-28-claude-q7-q15.md] Q8 · 8.4, 8.5 (8.1 setup changed: seeded demo, password demo12345) · built in c3ae967, 9df1126 · demo sample data, 24-phone catalog. Product images for the new phones arrive with the full render; ignore missing images until then.
- [done → reports/QA-2026-12-28-claude-q7-q15.md] Q9 · 9.1–9.4, then 1.1, 2.1 · built in 40ff8fa, 4a32ecb, 6b5d271 · full catalog render, avatars with fallback, orders as cards with filters, order timeline, new profile page.
- [done → reports/QA-2026-12-28-claude-q7-q15.md] Q10 · 9.5, 9.6, then 5.1, 1.1 · built in 7cf5a02, ee50aa0 · read-only demo admin (`demo-admin@phonealone.test` / `demo12345`), compare up to 3 phones.
- [done → reports/QA-2026-12-28-claude-q7-q15.md] Q11 · 9.7, 9.8, then 1.1 · built in 1aa0952, 0f1d864 · wishlist (hearts, header count, `/wishlist`), Find my phone quiz (`/find`).
- [done → reports/QA-2026-12-28-claude-q7-q15.md] Q12 · 9.9–9.13, then 1.1, 5.1 · built in ef77cda, eaff2f1, 4df5578, 1e4d44e, 04aed03 · 360° viewer, catalog sort/presets/badges/skeletons, product page specs/ratings/related, admin dashboard + spec fields, one-click demo login, demo chip checklist, welcome tour, 404.
- [done → reports/QA-2026-12-28-claude-q7-q15.md] Q13 · 9.14–9.17, then 1.1, 5.1, 9.13 · built in c5b5430 · post-launch fixes: tablet/phone layout (product picture over title, squeezed header search, Sort by, Orders width), store confirm dialog instead of window.confirm, cart drops removed phones and checkout skips login when signed in, admin storefront view-only (dashboard landing, admin menu and demo checklist, no cart/wishlist/reviews/tour) and shopper API routes 403 for admins.
- [done → reports/QA-2026-12-28-q14-live-cache.md] Q14 · 9.18 on the live site after deploy · built in 07e17af · hosting cache headers (pages no-cache, hashed assets immutable).
- [done → reports/QA-2026-12-28-claude-q7-q15.md] Q15 · 9.19, then 9.16 step 3 · built in 02e3853 · admin layout and interactive menu (sliding highlight, badges, fold to icons, phone tabs), New product button, account-only admin dropdown.
- [done → reports/QA-2026-12-28-q16-admin-icons.md] Q16 · 9.20, then 9.19 step 3 · built in 5597244 · Blender clay icons in the admin menu and on the New product button (hover loop, reduced motion = still).
- [done → reports/QA-2026-12-28-q17-admin-products.md] Q17 · 9.21, then 9.19 · built in 06d9d7f · admin All Products table (picture, stock bar, rating, reviews; search, brand, sort, low-stock toggle; Edit / View in store / Reviews / Delete).
- [done → reports/QA-2026-12-28-q18-admin-reviews.md] Q18 · 9.22, then 9.21 step 4 · built in 8a147b2 · admin reviews feed (phone picker with ?product=, star bars filter, search, sort, dates, demo flag, delete via store dialog).
- [done → reports/QA-2026-12-28-q19-admin-orders-users.md] Q19 · 9.23 · built in 2c1a5d8 · admin orders (status chips, filter, customer/date, phone cards), order status stepper, users (avatar, role chip, search), shared New/Update product form.
- [done → reports/QA-2026-12-28-q20-writable-admin.md] Q20 · re-test F-011 (9.21 step 5 at 375 × 812 and 768 px) and F-007 (1.1–1.4, 2.1, 5.1–5.3 against the seed), then the writable-admin branches as `admin@phonealone.test` (setup in CHECKLIST "How to read a check"): 5.4 (creates `QA-TEST Phone`), 9.21 step 4 (confirm Delete on it: demo admin 403, then admin), 9.22 step 5 (delete your own QA-TEST review), 9.23 steps 2 and 4 · built in a248fb2, 2132d1e · phone product toolbar one control per row; checklist uses the seed accounts, 24 phones and the current dashboard.
- [done → reports/QA-2026-12-28-q21-role-ticks.md] Q21 · re-test F-009 (9.16 steps 1–4: Shopper demo opens a 360° view, then Admin demo in the same browser sees 0 ticks until it does things itself; log back in as Shopper demo and the 360° tick is still there) · built in 7b8faa4 · demo checklist ticks per role.
- [done → reports/QA-2026-12-28-q22-fixes-order.md] Q22 · re-test F-011 (9.21 step 5 at 375, 768, 1024, 1280 px) and F-007 (1.4), then 9.23 step 2 writable branch: run `npm run qa:order`, open the printed `qa-test-…` order, "Mark as Shipped" as the demo admin (403), then as `admin@phonealone.test` (stepper moves, Processing badge drops by one) · built in da0feea, 6ec8fdd · toolbar wraps by its own width; QA order script.
- [done → reports/QA-2026-12-28-q23-admin-icons.md] Q23 · re-test F-010 (9.20: each `/images/admin/*.webp` under 10 KB, icons look the same) · built in 7d76629 · admin icon strips at WebP quality 80.

- [done → reports/QA-2026-12-29-q24-stripe-live.md] Q24 · 3.8 on the live site (read-only `curl`), then 3.6 on the emulators (still the payments-off page there: no local keys) · built in config only, deployed 2026-12-29 (no code commit) · Stripe test keys on prod: restricted secret (PaymentIntents write) + publishable key. Never pay on the live site: that is 3.7 (owner).

- [done → reports/QA-2026-12-29-q25-f012-retest.md] Q25 · re-test F-012 / 3.7 on live, one owner-authorized test checkout · built in 7c081ef · success, Processing order, stock 17 to 16.

- [done → reports/QA-2026-12-29-q26-css-split.md] Q26 · 9.24, then 1.1, 3.1, 6.1 at 375 × 812 on the emulators · built in 503def5 · presentability refactor phase 1: App.css split by area into frontend/src/styles (no visual change expected).

- [done → reports/QA-2026-12-29-q27-refactor-parity.md] Q27 · 9.25, then 3.1, 3.2, 3.5, 3.6, 8.1, 9.4, 9.15, 9.21 on the emulators (desktop and 375 × 812) · built in 8891dde · presentability refactor phases 2–4: All Products on the shared AdminTable, Cart/ConfirmOrder/Register/UpdateProfile split, payments-off copy for visitors, price preview in lib/orderPrices, checkout handlers out of ordersRouter. Expected visible changes only: Confirm order prices in store format, new payments-off copy, Name/Avatar labels now focus their fields, "No products yet." on an empty catalog.

- [done → reports/QA-2026-12-29-q28-claude.md] Q28 · re-test F-013 (6.1 at 375 × 812) and F-014 (9.21 step 5, 9.24, 9.25 step 1 at 375 × 812, also reduced motion), then a quick look at Home at 576 px and desktop (lobby unchanged there) and Orders/Users at 375 (still cards, no sideways page scroll) on the emulators · built in 30553bd · F-013 shorter phone lobby, F-014 table wrap contains its absolute children.

- [done → reports/QA-2026-12-29-q29-claude.md] Q29 · 3.9 on the emulators (desktop and 375 × 812) · built in 6100653 · Order success shows a local room render instead of the hotlinked freepngimg.com picture.

## Blocked (needs the owner first)

- none

## Owner only (`human`)

- 3.7 ✅ 2026-12-29 Q25 retest passed, F-012 verified. Order pi_3UrhcAKMQD2CFizW1J3YDLib Processing, stock 17 to 16. See reports/QA-2026-12-29-q25-f012-retest.md.

- 3.7 Stripe test payment completed in Q25 under the owner-authorized single-checkout exception.
- 6.4 overall look on desktop and phone (now the rooms design)
- 7.3 admin on the live site · 7.4 kill switch wired to the budget
- 8.3 demo account on the live site (after Carl deploys it)
