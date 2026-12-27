# Status: Phone_Alone demo revamp (updated 2026-12-28, late)

`origin/main` = `8395664` (demo guards, pushed and deployed 2026-12-25). `revamp` is ahead with local commits below: **not pushed, not deployed**. Push (`revamp:main`) and deploy only when Carl says so. Live: https://phonealone.web.app. PhoneAlone is Carl's main employer showcase: lean rich and polished.

## Done recently (revamp, approved by Carl 2026-12-28)
- `c3ae967` P1 lived-in demo data: products use catalog-slug ids; `scripts/seed.js` updates in place (keeps real reviews, deletes old random-id copies by name, never creates prod accounts without a given password). `functions/src/lib/sampleData.js`: ~30 public reviews from made-up customers (no Auth accounts), 20 admin history orders, demo avatar/address/3 reviews/5 orders. `demoReset` restores the demo set hourly; `sample: true` orders never touch stock. New API: `PUT /me/shipping` (demo 403), `GET /me/reviews` (incl. hidden demo reviews), `shippedAt` on Shipped. Shipping form prefills `user.shippingInfo`. Emulator seed creates `demo@phonealone.test` / `demo12345` (uid `demo-local`, the Functions-emulator default).
- `9df1126` P2 catalog: 24 phones, 16 brands, $159–$1999, optional specs `battery, charging, refresh, weight, network` (validated in `parseProduct`). Generator was a one-off; edit `products.json` directly.
- `9857901` P3 studio scene: `design/blender/rooms.py` (sweep backdrop = `room.wall`, plinth = `room.floor`, per-phone `SHAPES`: camera layouts, flip/fold forms). `PA_OUT=<dir> PA_SAMPLES=64` renders previews elsewhere. Carl approved the preview look.
- Tests: API 48/48, frontend 52/52, lint clean.

## Done 2026-12-28 (side session, revamp, local only)
- `40ff8fa` full render (24 phones, 48 images ~9 KB + empty; old 11 removed). Contact sheet in the session notes folder.
- `4a32ecb` avatars (`design/blender/avatars.py`) + `layouts/Avatar.jsx` onError fallback (Header, UpdateProfile, Profile).
- `6b5d271` P4: order cards + status filter tabs + empty state (`layouts/EmptyState.jsx`), order detail timeline/address/summary/Buy again/Review (`?review=1` opens the dialog), Profile (stats, `AddressEditor` via `PUT /me/shipping`, My reviews, latest 3 orders). `formatDate` in `lib/format.js`.
- `7cf5a02` read-only demo admin: `DEMO_ADMIN_UID` (emulator `demo-admin-local`, `demo-admin@phonealone.test` / `demo12345`). Lock in `middleware/auth.js` (every non-GET 403 for it); `lib/redact.js` masks real customers' emails/addresses for it; demoReset restores it (same DEMO_PASSWORD, state doc `system/demoAdminReset`). Banner in `AdminRoute`.
- `91da7d8` 360 strips `public/images/spin/<id>.webp` (12 frames x 360x450, `design/blender/spin.py`). Viewer not built yet.
- `ee50aa0` compare (`src/features/compare/`, localStorage, max 3, tray, `/compare`), `lib/specs.js` (grouped specs + `winners`), `lib/useCatalog.js` (`GET /products/summary`, new, CDN-cached), wishlist API (`routes/wishlist.js`: GET/PUT/DELETE `/me/wishlist/:id`, demo sample `DEMO_WISHLIST` restored hourly).
- Tests: API 58/58 (one pre-existing demo test flaked once with a 401, passed on rerun), frontend 68/68, lint + build clean.

## Next up (in order; estimates for Claude)
1. **Wishlist UI** (1 h): RTK slice in `src/features/wishlist/` (load on login, toggle), heart button on cards (`.card-actions` in `Product.jsx`) and product page, `/wishlist` page (protected) with move-to-cart, header heart with count. Guests: toast with login link. QA 9.7.
2. **Quiz** "Find my phone" (1.5 h): `/find`, `features/quiz/score.js` (pure, tested) over `useCatalog`; budget, priority (camera/battery/speed/compact/foldable via `isFoldable`), size, brand. Top 3 results. QA 9.8.
3. **360 viewer** (1.5 h): `features/spin/SpinViewer.jsx` on the product page; button only for seeded images (`/images/rooms/`); loads the strip on open; drag + arrow keys; background-position steps of 1/12. QA 9.9.
4. **P5**, **P6**, **P7** as planned (see plan in session notes): catalog sort/presets/badges/skeletons, product page grouped specs from `lib/specs.js` + rating bars + related phones (split `ProductDetails.jsx`, 260 lines), cart thumbnails, admin KPIs/chart/low stock/new spec fields, footer "specs approximate"; one-click demo login (customer + demo admin, behind a flag), welcome tour, checklist, reset chip, 404 art, add-to-cart toast; axe checks, README (document `DEMO_ADMIN_UID`).
5. Then Carl: push `revamp:main`, deploy, prod seed refresh (README step 7), set `DEMO_ADMIN_UID` in `functions/.env.phonealone` if he wants the demo admin live.

## QA
- No open findings. Queue: Q7, Q8, Q9 (9.1-9.4 P4), Q10 (9.5 demo admin, 9.6 compare). Section 8 setup now uses the seeded demo (`demo12345`). Owner-only: 3.7, 6.4, 7.3, 7.4, 8.3.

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
