# Status: Phone_Alone demo revamp (updated 2026-12-28)

`origin/main` = `8395664` (demo guards, pushed and deployed 2026-12-25). `revamp` is ahead with local commits below: **not pushed, not deployed**. Push (`revamp:main`) and deploy only when Carl says so. Live: https://phonealone.web.app. PhoneAlone is Carl's main employer showcase: lean rich and polished.

## Done recently (revamp, approved by Carl 2026-12-28)
- `c3ae967` P1 lived-in demo data: products use catalog-slug ids; `scripts/seed.js` updates in place (keeps real reviews, deletes old random-id copies by name, never creates prod accounts without a given password). `functions/src/lib/sampleData.js`: ~30 public reviews from made-up customers (no Auth accounts), 20 admin history orders, demo avatar/address/3 reviews/5 orders. `demoReset` restores the demo set hourly; `sample: true` orders never touch stock. New API: `PUT /me/shipping` (demo 403), `GET /me/reviews` (incl. hidden demo reviews), `shippedAt` on Shipped. Shipping form prefills `user.shippingInfo`. Emulator seed creates `demo@phonealone.test` / `demo12345` (uid `demo-local`, the Functions-emulator default).
- `9df1126` P2 catalog: 24 phones, 16 brands, $159–$1999, optional specs `battery, charging, refresh, weight, network` (validated in `parseProduct`). Generator was a one-off; edit `products.json` directly.
- `9857901` P3 studio scene: `design/blender/rooms.py` (sweep backdrop = `room.wall`, plinth = `room.floor`, per-phone `SHAPES`: camera layouts, flip/fold forms). `PA_OUT=<dir> PA_SAMPLES=64` renders previews elsewhere. Carl approved the preview look.
- Tests: API 48/48, frontend 52/52, lint clean.

## In progress
- Nothing uncommitted. Product images for the 24 new ids do not exist yet (site shows broken images until the render).

## Next up (in order; estimates for Claude)
1. **Full render** (~5 min): `"/c/Program Files/Blender Foundation/Blender 5.3/blender.exe" -b --factory-startup --python design/blender/render.py`. Delete the 11 old `frontend/public/images/rooms/*.webp` of removed phones; keep `empty.webp` (re-rendered). Check a contact sheet of all 48 before committing. Images ~50 KB each.
2. **Avatars** `frontend/public/images/avatars/{demo,customer,admin}.webp` (Blender, stylised, no real faces); add an `onError` fallback to `/images/default-user_1.jpg` wherever avatars show.
3. **P4 Orders + Profile** (~3 h): orders as cards (thumbnail, date, total via `formatPrice`, status pill), status filter tabs, empty state; order detail timeline (paidAt/shippedAt/deliveredAt), address card, "Buy again", "Review this phone". Profile: header card, stats (orders, spent, reviews), default address card (edit via `PUT /me/shipping`; demo read-only), "My reviews" (`GET /me/reviews`, "only you see this" for hidden), latest 3 orders. Fix `createdAt.substring` date.
4. **Extra features (all approved)**: compare up to 3 phones (2 h); wishlist with hourly-restored demo sample (2 h); "Find my phone" quiz (1.5 h); 360° spin, 12 Blender frames per phone, lazy-loaded (3 h); read-only demo admin login, every write 403 (2.5 h, security: tests for every admin write route).
5. **P5 other sections** (4–5 h): catalog sort + price presets + Low stock/New/Sold out badges + skeletons; product page grouped specs incl. new fields, rating bars, related phones; cart thumbnails; header avatar; admin dashboard KPIs, revenue chart, low-stock list, admin forms for the new spec fields. Footer: "specs approximate".
6. **P6 engaging** (2–3 h): one-click "Try the demo" login behind a flag (password goes into the bundle; remove before Stripe live), 4-step welcome tour for demo users, "Things to try" checklist, "resets in N min" chip, empty-room art for empty states + 404, add-to-cart toast with thumbnail.
7. **P7**: axe checks for new pages, QA checklist + queue lines, README. Then Carl deploys and runs the prod seed refresh (README step 7, with `SEED_ADMIN_EMAIL=admin1@… SEED_USER_EMAIL=customer1@…`, no passwords needed).

## QA
- No open findings. Queue: Q7 (demo guards, 8.1/8.2) and Q8 (8.4 sample data, 8.5 seed re-run). Section 8 setup now uses the seeded demo (`demo12345`). Owner-only: 3.7, 6.4, 7.3, 7.4, 8.3.

## Blockers / waiting on owner
- Stripe test keys. Rotate the leaked MongoDB Atlas user and PayPal sandbox secret (still in public git history; most urgent). History rewrite to drop them: Carl's call.
- `firebase-tools` 16 needs Java 25 (CI + local) first.

## Decisions to remember
- Demo lock stays: profile changes 403, demo reviews hidden and uncounted, hourly reset. Sample data survives because the reset rewrites it (A+C plan), not because it is exempt.
- Remove the portfolio demo-login entry (and the one-click demo button) before Stripe goes live.
- All-Firebase on Blaze; deploy with `--project prod`; tests/emulators pin `demo-phone-alone`. Cost guards stay: rate limits, maxInstances 3, $10 kill switch. Never create prod accounts with passwords Claude picks.
- The API owns the brand list (`BRANDS` in `functions/src/lib/validate.js`). Ratings 0–5, prices via `formatPrice`.
- Room label text: white or ink by 4.5:1 on `room.floor` (`textOn` in `lib/room.js`).
- localhost:5173 may be Venzync's; never clear its localStorage. If ports 8080/9099 are taken by another project's emulators, don't stop them.
- Backup branch `backup/pre-rewrite-2026-12-25` can be deleted once Carl is happy.
