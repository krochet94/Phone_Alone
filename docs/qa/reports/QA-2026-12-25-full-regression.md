# QA report: Q4 full regression, 2026-12-25

**Queue line:** - [done → reports/QA-2026-12-25-full-regression.md] Q4 · full regression: 1.1–1.6, 2.1–2.3, 3.1–3.6, 4.1–4.3, 5.1–5.4, 6.1–6.3, 6.5, 6.6 on the emulators, then 7.1–7.2 on the live site (read-only: browse, add to cart, `curl -sI`; never log in, register, review, check out or burst requests there) · built in 4f2a0e0 · final pass before the portfolio. 4.1: try logout 3 times. Room images are local renders in `frontend/public/images/rooms/`: a broken one is a finding.

**Build:** `revamp` at `272bd33`. **Tester:** Codex.

**Where:** Local Vite at `http://localhost:5173` and Firebase Emulator Suite under `demo-phone-alone`. Chromium at 1320 × 900 and 375 × 812. Authenticated follow-up ran in the built-in Codex browser at 1320 × 900. Live site at `https://phonealone.web.app` in an isolated signed-out browser context. Header checks used five HEAD requests spaced at least four seconds apart.

**Test data/accounts used:** Seeded local catalog (11 phones), demo shopper and admin, a temporary four-star review and product, and temporary browser carts. The live cart contained one Infinix Hot 11s. The owner’s later live sign-in took place separately from the signed-out live checks.

**End state:** Local test carts emptied, admin signed out, browser viewport restored, and the Vite and emulator processes started for Q4 stopped. Port 5173 was free after cleanup.

## Summary

| Result | Count |
|---|---:|
| ✅ Pass | 22 |
| ❌ Fail (finding) | 6 |
| ⛔ Blocked | 1 |
| ⏭ Skipped (human) | 4 |

## Findings

- [F-001](../findings/F-001.md) (minor), home layout and copy differ from the checklist (1.1).
- [F-002](../findings/F-002.md) (minor), product detail brand caption differs from the checklist (2.1).
- [F-003](../findings/F-003.md) (major), the remove control covers the cart’s plus button on mobile (6.1).
- [F-004](../findings/F-004.md) (minor), the current checkout step uses a different color from the checklist (3.3).
- [F-005](../findings/F-005.md) (major), the unconfigured payment page omits the Confirm order link (3.5).
- [F-006](../findings/F-006.md) (minor), the dashboard palette differs from the checklist (5.1).
- No findings were marked fixed at the start of Q4.

## Results per check

| Check | Result | Observation |
|---|---|---|
| 1.1 | ❌ F-001 | Header, 11 results, eight cards, and page 2 present. The rooms redesign changed the hero, filter position, and catalog heading. |
| 1.2 | ✅ | All brands followed by the nine seeded brands. Apple showed exactly two Apple phones and the Clear all control. |
| 1.3 | ✅ | The 4+ stars filter returned iPhone 13 Pro, Xiaomi 11T Pro, and Realme 9 5G Speed. |
| 1.4 | ✅ | Apple with 64 GB+ RAM showed the expected empty state. Clear filters restored the defaults and 11 results. |
| 1.5 | ✅ | Enter on `galaxy` opened `/search/galaxy` with the Galaxy S21 Ultra as the only result. Clearing the field and pressing Enter returned to `/`. |
| 1.6 | ✅ | Reloaded with the seeded shopper session after restarting and re-seeding the emulators. The catalog loaded signed out, and Apple showed the two expected phones. |
| 2.1 | ❌ F-002 | Brand caption reads “APPLE” instead of “Brand: Apple.” Title, five stars, seeded review, carousel, $1,170.00 price, specs, stock, and Gadget Hub seller matched. |
| 2.2 | ✅ | Minus disabled at 1. Plus disabled at the seeded stock limit of 5. Tab, Enter, and Space operated the quantity controls. |
| 2.3 | ✅ | Selected 4 stars with the keyboard. Submit started disabled and the stars showed a focus ring. “Review posted successfully” appeared, and the four-star QA review was visible under Customer reviews. |
| 3.1 | ✅ | One cart line, two units and $2,340.00. Plus showed three units and $3,510.00, minus restored two and $2,340.00, and reload retained the cart. |
| 3.2 | ✅ | Accepted the remove confirmation. The empty room and “Your cart is empty” appeared, the count was 0, and Shop phones returned home. |
| 3.3 | ❌ F-004 | Checkout sent the signed-out shopper to login and returned them to `/shipping` after sign-in. The three steps and current Shipping marker were present. The current badge was dark purple where the checklist specifies green. |
| 3.4 | ✅ | Blank Country kept the form on `/shipping` and showed “Please select an item in the list.” Philippines was accepted, and the confirmation address ended in “, Philippines.” |
| 3.5 | ❌ F-005 | Shipping linked back to the saved form. The disabled-payments page displayed no checkout step bar or Confirm order link. |
| 3.6 | ✅ | Proceed to Payment displayed “Payments are not configured” at `/payment`, with no card form. |
| 4.1 | ✅ | Three independent owner sign-ins showed the shopper avatar and name. Each logout showed “Logged out” and the Log in link. Every reload kept the shopper signed out. |
| 4.2 | ✅ | The owner supplied the deliberately wrong password for `qa-test-1@phonealone.test`. The browser showed “Invalid email or password” and stayed on `/login`. |
| 4.3 | ✅ | Signed-out `/me` redirected to `/login`. The signed-in shopper opening `/dashboard` landed on `/` and stayed signed in. |
| 5.1 | ❌ F-006 | The sidebar, counts, and absent site footer matched. The yellow Users card had dark text. The palette no longer includes the light-blue card described in the checklist. |
| 5.2 | ✅ | Tab reached Products. First Enter showed All and Create, and the second hid both. The URL stayed on `/dashboard`. |
| 5.3 | ✅ | Create and edit each showed the same 17 brands, ending in Others. The seeded iPhone edit form selected Apple. |
| 5.4 | ⛔ | Creation assertions passed. The picker accepted images, and QA-TEST Phone appeared in the admin table and catalog at $99 with stock 3. The table exposed the expected Edit and Delete names. The Delete cleanup step permanently deletes the record, so cleanup used emulator shutdown. |
| 6.1 | ❌ F-003 | Mobile pages fit horizontally. Header, filters, two-column rooms, and the catalog heading were positioned as expected. The cart’s plus button was covered by the remove control. |
| 6.2 | ✅ | First Tab revealed Skip to content. Enter focused `main`. Header and filter controls showed focus indicators. Cards had one title tab stop with a yellow focus ring. Enter opened the first product. |
| 6.3 | ✅ | Cart, search, rating, and quantity accessible names matched. Shipping and Confirm order exposed a “Checkout progress” navigation, with Shipping marked `aria-current="step"`. |
| 6.5 | ✅ | All 11 catalog room images loaded across both pages. Coloured labels were readable on desktop and mobile. Product back and front views, the empty cart room, and footer disclosures were present. |
| 6.6 | ✅ | QA-TEST Phone showed its uploaded room image, a neutral dark label, and readable white name and price text on the storefront. |
| 7.1 | ✅ | Live catalog showed 11 found and loaded room images. Both Infinix views loaded. The cart showed one Infinix Hot 11s at $130.00. Zero browser console errors. |
| 7.2 | ✅ | Two brands responses had `Cache-Control: public, max-age=0, s-maxage=3600` and `X-Cache: HIT`. Three anonymous `/me` responses were 401 and returned `r=294`, `r=293`, and `r=292`. [Captured headers](../evidence/Q4-2026-12-25-live-headers.txt) |

Human checks skipped: 3.7, 6.4, 7.3, and 7.4.

## Follow-up evidence

- [Stale session before restart](../evidence/Q4-resume-stale-before.jpg) and [signed-out Apple results after restart](../evidence/Q4-resume-stale-after.jpg).
- [Keyboard star selection](../evidence/Q4-resume-review-keyboard.jpg), [posted review](../evidence/Q4-resume-review-posted.jpg), and [required country message](../evidence/Q4-resume-country-required.jpg).
- [Logout 1](../evidence/Q4-resume-logout-1.jpg), [logout 2](../evidence/Q4-resume-logout-2.jpg), [logout 3](../evidence/Q4-resume-logout-3.jpg), and [wrong-password toast](../evidence/Q4-resume-wrong-password.jpg).
- [Admin keyboard toggle](../evidence/Q4-resume-admin-keyboard.jpg), [product create form](../evidence/Q4-resume-admin-create-form.jpg), [product edit form](../evidence/Q4-resume-admin-edit-form.jpg), [upload preview](../evidence/Q4-resume-admin-create-ready.jpg), [admin product row](../evidence/Q4-resume-admin-product-list.jpg), and [storefront card](../evidence/Q4-resume-qa-room.jpg).

## Test data created (for cleanup)

- The temporary local carts were emptied. Closing the isolated live tab discarded its cart.
- The second emulator seed replaced the four-star `QA-TEST review` on Infinix Hot 11s. Final emulator shutdown discarded `QA-TEST Phone` and its uploaded image.
- The built-in browser can retain the QA shipping details in localhost storage. The country and address were test values entered for 3.4.

## Needs the owner

- Review F-003 and F-005 before the portfolio release. F-001, F-002, F-004, and F-006 describe expectations that differ from the current design.
- All requested sign-ins are complete. The permanent Delete cleanup step in 5.4 remains blocked under the QA rules.
