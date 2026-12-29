# Status: Phone_Alone (updated 2026-12-29)

Live: https://phonealone.web.app. Hosting redeployed 2026-12-29 from `98ee604` (Order success local image); `api` last deployed 2026-12-29 from `41350ae` with Stripe test keys (checkout ON, `/api/health` → `payments:true`); rules = `44eb45f`. `main` = `revamp` = `origin/main` = `origin/revamp` (latest commit: this STATUS update). Demo logins are public: shopper `demo@phonealone.test`, read-only admin `demo-admin@phonealone.test`, both `demo12345`, plus one-click buttons (`VITE_DEMO_PASSWORD` in `frontend/.env.production.local`). PhoneAlone is Carl's main employer showcase: lean rich and polished.

## Done recently
- Revamp P1–P7 and admin redesign phases 1–5 (rooms catalog, demo data, wishlist, compare, quiz, 360, admin layout/menu/clay icons, products table, reviews feed, orders/stepper/users, shared product form): git log up to `2c1a5d8`.
- QA fixes 2026-12-28/29: F-008 header 375px (`82d49cb`); F-011 products toolbar wraps by its own width (`a248fb2`, `da0feea`); F-007 checklist matches the seed (`2132d1e`, `6ec8fdd`); F-009 demo ticks per role (`7b8faa4`, `lib/tried.js`: `triedFeatures` / `triedFeatures:admin`); F-010 admin icons WebP q80, all under 10 KB (`7d76629`).
- `npm run qa:order` (`functions/scripts/qa-order.js`, emulators only): one QA-TEST Processing order for `shopper@phonealone.test`, for the writable order-status check.
- Codex QA Q16–Q22 all pass (reports in `docs/qa/reports/`). Claude ran the live owner checks 6.4, 8.3, 7.3 (demo part), 7.4 (logs): pass, `docs/qa/reports/QA-2026-12-29-claude-live-owner.md`.
- Carl (2026-12-29): leaked MongoDB Atlas user + cluster and PayPal sandbox app/accounts deleted; portfolio entry updated (demo12345, admin demo). No history rewrite needed.
- Frontend 139/139 (axe incl.), API 64/64, lint + build clean.

- 2026-12-29: F-012 (Stripe API 2026-12-16 refuses `payment_method_types`) fixed `7c081ef`, api deployed; Codex Q25 live 3.7 PASS (order `pi_3Urhc…`, stock 17→16, `1a2394c`).
- 2026-12-29: Stripe test checkout ON in prod. Secret `STRIPE_SECRET_KEY` v2 = restricted `rk_test_` key `phonealone-api` (Payment Intents: Write only; v1 = old placeholder). `pk_test_…Cd4C` in `frontend/.env.production.local` (git-ignored). No code change; QA 3.7 rewritten, 3.8 added, Q24 queued.

- 2026-12-29: Order success uses a local room render (`nothing-phone-3a-front.webp`) instead of the hotlinked freepngimg.com picture (`6100653`, hosting deployed 2026-12-29 from `98ee604`). QA 3.9 added; Q29 PASS (Claude, desktop + 375). Column widened on phones (`138f656`, rechecked at 375).
- 2026-12-29: ESLint for `functions/` (Carl OK'd): `functions/eslint.config.mjs` with max-lines 300 / function 100 / complexity 20; root `npm run lint` and CI lint both folders (`1484413`). Fixed: two useless assignments in `demoReset.js` (no behaviour change), `_next` in the error handler, `test/demo.test.js` split (new `test/demoReset.test.js`). Frontend 149/149, API 64/64, lint + build clean.

- 2026-12-29: live smoke 7.1 PASS and real-admin 7.3 PASS (Carl signed in, Claude saved Infinix stock 30→29→30), report `docs/qa/reports/QA-2026-12-29-live-smoke-claude.md`. Flaky API 401 fixed (`fd96a58`): two demo tests signed in before the first reset, whose password rewrite revokes older tokens (the emulator always checks revocation).

## In progress
- Presentability refactor DONE 2026-12-29 (`503def5`..`bddddce`, pushed, deployed 2026-12-29 (hosting + api from `41350ae`)): App.css split into `src/styles`; All Products on `AdminTable` (`stacked={false}`); Cart/ConfirmOrder/Register/UpdateProfile split (`CartItem`, `CartSummary`, `AvatarField`); `lib/orderPrices.js`; payments-off copy for visitors; `ordersRouter` handlers extracted; README code tour. Now: no file >300 lines, no function >100 / complexity >20, every routed screen tested. Frontend 149/149, API 64/64, lint + build clean. Codex Q26/Q27 ran (`1ec6990`): all pass except F-013 (phone heading below fold) and F-014 (All Products page 760px wide at 375, a phase-2 regression); both fixed (`30553bd`, `b487b56`) and verified by Claude (Q28, spare-port emulators).

## Next up
1. Recruiter polish (Carl asked 2026-12-29 if PhoneAlone is a strong demo: yes, if the first 10 seconds sell it). Top of `README.md`: 60-second GIF/video + "Try it: one click" link to the live demo logins; then 2–3 resume bullets with numbers (tests, cost guards, server-priced Stripe checkout, F-012 story). Docs only, no code change.
- Nothing else required. Carl (2026-12-29): keep `STRIPE_SECRET_KEY@1` (placeholder, harmless) and skip rolling the unused 2022 Stripe key `…7T5L`.

## Possible follow-ups (not started)
- Admin can still reach `/me/update` and `/password/update` (not linked; kept for the real admin).
- Wishlist route has no per-user rate limit beyond the global one.
- Backup branch `backup/pre-rewrite-2026-12-25` can be deleted once Carl is happy.

## QA
- Findings: none open. F-007 to F-014 all verified (F-013/F-014 by Claude Q28, spare-port emulators).
- Queue `todo`: none (Q29 3.9 passed, run by Claude). Owner-only left: none (7.3 passed 2026-12-29). 3.7 passed (Q25).
- Writable-admin checks: seeded local `admin@phonealone.test` / `admin12345` (emulators only, Carl allowed it for Codex); delete only QA-TEST records the tester made.

## Blockers / waiting on owner
- `firebase-tools` 16 needs Java 25 (CI + local) first; stay on 15.x.

## Decisions to remember
- Running cost estimate (2026-12-29): ~$0–0.10/month; hourly `demoReset` (720 runs) sits far inside the free tiers. Only paid risk: a 4th Cloud Scheduler job on the billing account ($0.10) and function images over 0.5 GB.
- Admins browse the storefront view-only: no cart, wishlist, reviews, checkout or shopper pages (UI and API). Compare stays (local only).
- Demo lock stays: profile changes 403, demo reviews hidden and uncounted, hourly reset; demo admin writes 403 in `authenticate`. Demo checklist ticks are per role (Carl).
- Stripe keys: Claude never handles secret keys; Carl sets them via `firebase functions:secrets:set`. Never put `sk_`/`rk_` keys in `VITE_*` files (Carl once pasted the rk key there; caught before build).
- Remove the portfolio demo-login entry, the one-click demo buttons and `VITE_DEMO_PASSWORD` before Stripe goes live.
- All-Firebase on Blaze; deploy with `--project prod` (`--only hosting` for frontend only); tests/emulators pin `demo-phone-alone`. Cost guards stay: rate limits, maxInstances 3, $10 kill switch. Never create prod accounts with passwords Claude picks; Claude never types passwords on the live site (one-click demo buttons are fine).
- Spare emulator ports when others are taken: temp copy of `firebase.json` with auth 19099, firestore 18080 (websocketPort 19151), storage 19199, hub 14400, logging 14500, ui off; `firebase emulators:exec --config <copy>`, then delete the copy. Stop only emulators you started.
- Auth store default `user` is `{}` (truthy): use `isAuthenticated` for "signed in"; `auth.loading === false` means the user has loaded.
- The API owns the brand list (`BRANDS` in `functions/src/lib/validate.js`). Ratings 0–5, prices via `formatPrice`. Foldable = name matches fold/flip/razr.
- Admin icons: `design/blender/admin_icons.py` (Blender at `C:\Program Files\Blender Foundation\Blender 5.3\blender.exe`, `-- <key>` for one), keep strips under 10 KB.
- On Windows, don't give two files in one folder names that differ only by case/extension.
- localhost:5173 may be Venzync's or PhoneAlone's own Vite (Carl's); never stop it or clear its localStorage.
