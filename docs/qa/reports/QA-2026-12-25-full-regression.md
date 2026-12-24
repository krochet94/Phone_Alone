# QA report: Q4 full regression, 2026-12-25

**Queue line:** - [done → reports/QA-2026-12-25-full-regression.md] Q4 · full regression: 1.1–1.6, 2.1–2.3, 3.1–3.6, 4.1–4.3, 5.1–5.4, 6.1–6.3, 6.5, 6.6 on the emulators, then 7.1–7.2 on the live site (read-only: browse, add to cart, `curl -sI`; never log in, register, review, check out or burst requests there) · built in 4027737 · final pass before the portfolio. 4.1: try logout 3 times. Room images are local renders in `frontend/public/images/rooms/`: a broken one is a finding.

**Build:** `revamp` at `070b157`. **Tester:** Codex.

**Where:** Local Vite at `http://localhost:5173` and Firebase Emulator Suite under `demo-phone-alone`. Chromium at 1320 × 900 and 375 × 812. Live site at `https://phonealone.web.app` in an isolated signed-out browser context. Header checks used five HEAD requests spaced at least four seconds apart.

**Test data/accounts used:** Seeded local catalog (11 phones), seeded reviews, and temporary browser carts. The live cart contained one Infinix Hot 11s. The owner’s later live sign-in took place separately from the signed-out live checks.

**End state:** Local test carts emptied, browser viewport restored, and the Q4 Vite and emulator processes stopped. Port 5173 was free at the start and after cleanup.

## Summary

| Result | Count |
|---|---:|
| ✅ Pass | 11 |
| ❌ Fail (finding) | 3 |
| ⛔ Blocked | 15 |
| ⏭ Skipped (human) | 4 |

## Findings

- [F-001](../findings/F-001.md) (minor), home layout and copy differ from the checklist (1.1).
- [F-002](../findings/F-002.md) (minor), product detail brand caption differs from the checklist (2.1).
- [F-003](../findings/F-003.md) (major), the remove control covers the cart’s plus button on mobile (6.1).
- Re-tests: no findings were marked fixed at the start of Q4.

## Results per check

| Check | Result | Observation |
|---|---|---|
| 1.1 | ❌ F-001 | Header, 11 results, eight cards, and page 2 present. The rooms redesign changed the hero, filter position, and catalog heading. |
| 1.2 | ✅ | All brands followed by the nine seeded brands. Apple showed exactly two Apple phones and the Clear all control. |
| 1.3 | ✅ | The 4+ stars filter returned iPhone 13 Pro, Xiaomi 11T Pro, and Realme 9 5G Speed. |
| 1.4 | ✅ | Apple with 64 GB+ RAM showed the expected empty state. Clear filters restored the defaults and 11 results. |
| 1.5 | ✅ | Enter on `galaxy` opened `/search/galaxy` with the Galaxy S21 Ultra as the only result. Clearing the field and pressing Enter returned to `/`. |
| 1.6 | ⛔ | Needs a verified local shopper session before restarting and re-seeding the emulators. |
| 2.1 | ❌ F-002 | Brand caption reads “APPLE” instead of “Brand: Apple.” Title, five stars, seeded review, carousel, $1,170.00 price, specs, stock, and Gadget Hub seller matched. |
| 2.2 | ✅ | Minus disabled at 1. Plus disabled at the seeded stock limit of 5. Tab, Enter, and Space operated the quantity controls. |
| 2.3 | ⛔ | Needs a verified local shopper session to post the keyboard review. |
| 3.1 | ✅ | One cart line, two units and $2,340.00. Plus showed three units and $3,510.00, minus restored two and $2,340.00, and reload retained the cart. |
| 3.2 | ✅ | Accepted the remove confirmation. The empty room and “Your cart is empty” appeared, the count was 0, and Shop phones returned home. |
| 3.3 | ⛔ | Signed-out checkout opened `/login?redirect=shipping`. Needs a verified local shopper session to confirm the redirect and step bar. |
| 3.4 | ⛔ | Needs an authenticated local checkout to check country validation and formatting. |
| 3.5 | ⛔ | Needs an authenticated local checkout to verify Shipping and Confirm order links. |
| 3.6 | ⛔ | Needs an authenticated local checkout to reach the payment configuration screen. |
| 4.1 | ⛔ | Needs three owner-entered local shopper sign-ins. Logout attempts completed: 0 of 3. |
| 4.2 | ⛔ | Needs the owner to enter the deliberately wrong local password and submit while QA observes. |
| 4.3 | ⛔ | Signed-out `/me` redirected to `/login`. Needs the local shopper session to verify the dashboard redirect. |
| 5.1 | ⛔ | Needs local demo admin sign-in. |
| 5.2 | ⛔ | Needs local demo admin sign-in. |
| 5.3 | ⛔ | Needs local demo admin sign-in. |
| 5.4 | ⛔ | Needs local demo admin sign-in. |
| 6.1 | ❌ F-003 | Mobile pages fit horizontally. Header, filters, two-column rooms, and the catalog heading were positioned as expected. The cart’s plus button was covered by the remove control. |
| 6.2 | ✅ | First Tab revealed Skip to content. Enter focused `main`. Header and filter controls showed focus indicators. Cards had one title tab stop with a yellow focus ring. Enter opened the first product. |
| 6.3 | ⛔ | Cart, search, star rating, and quantity controls had the expected accessible names. Needs authenticated checkout to check “Checkout progress” and the current-step marker. |
| 6.5 | ✅ | All 11 catalog room images loaded across both pages. Coloured labels were readable on desktop and mobile. Product back and front views, the empty cart room, and footer disclosures were present. |
| 6.6 | ⛔ | Needs local admin sign-in and creation of a QA product. |
| 7.1 | ✅ | Live catalog showed 11 found and loaded room images. Both Infinix views loaded. The cart showed one Infinix Hot 11s at $130.00. Zero browser console errors. |
| 7.2 | ✅ | Two brands responses had `Cache-Control: public, max-age=0, s-maxage=3600` and `X-Cache: HIT`. Three anonymous `/me` responses were 401 and returned `r=294`, `r=293`, and `r=292`. [Captured headers](../evidence/Q4-2026-12-25-live-headers.txt) |

Human checks skipped: 3.7, 6.4, 7.3, and 7.4.

## Test data created (for cleanup)

- Temporary cart contents only. The Apple iPhone 13 Pro cart was emptied in check 3.2. The two local checkout handoff carts were also emptied. Closing the isolated live tab discarded its cart.
- Emulator seed created the standard local records. Stopping the dedicated emulators discarded the seed and test state.

## Needs the owner

- Sign in at `http://localhost:5173/login?redirect=shipping` in the QA browser as the seeded local shopper. The local checkout remained at the sign-in form during the handoff.
- Enter the local shopper sign-ins for the three logout attempts and the stale-session check, submit one deliberately wrong local password for 4.2, and sign in once as the local demo admin.
