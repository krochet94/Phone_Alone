# QA report: Q19 admin orders, users and product forms, 2026-12-28

**Queue line:** - [done → reports/QA-2026-12-28-q19-admin-orders-users.md] Q19 · 9.23 · built in 2c1a5d8 · admin orders (status chips, filter, customer/date, phone cards), order status stepper, users (avatar, role chip, search), shared New/Update product form.

**Build:** `revamp` at `93c52f2` (same app build as `c98b08b`). **Tester:** Codex.

**Where:** Built-in Codex browser, desktop and 375 × 812, at `http://localhost:5173` on the `demo-phone-alone` emulators.

**Test data/accounts used:** Seeded Demo Admin, 25 orders, four user records and Google Pixel 9a.

**End state:** Demo Admin signed out. Viewport and reduced motion reset. The Vite and Firebase process trees started for this run were stopped, and their listener ports were free.

## Summary

| Result | Count |
|---|---:|
| ✅ Pass | 1 |
| ❌ Fail (finding) | 0 |
| ⛔ Blocked | 0 in demo scope |
| ⏭ Skipped (human) | 0 queued |

## Findings

None.

## Results per check

- **9.23 step 1 ✅.** The Orders table showed order ID suffix, customer and email, date, items, USD amount and status. The chips showed Processing 1, Shipped 5, Delivered 19 and All 25. Pressing each chip updated the active state and count. The status pills were amber, blue and green respectively. Demo Customer search returned five orders and `DEMO-1` returned one. An unmatched query showed “No orders match these filters.” and Clear filters restored all 25. Newest/oldest and both amount sorts ordered the rows correctly. [Orders table](../evidence/Q19-9-23-orders.jpg).
- **9.23 step 2 ✅ Demo scope.** Sample Processing, Shipped and Delivered orders showed reached dates and a ring around the active step. Shipped offered Mark as Delivered, and Delivered displayed “Delivered orders are final.” Mark as Shipped on `#DEMO-1` returned HTTP 403 and displayed “Demo admin is read-only: changes are off.” The order remained Processing, and the menu badge stayed at one. [Processing stepper](../evidence/Q19-9-23-order-stepper.jpg), [Delivered stepper](../evidence/Q19-9-23-delivered-stepper.jpg), [403 result](../evidence/Q19-9-23-status-refused.jpg).
- **9.23 step 3 ✅.** All four user rows had loaded avatars, name, email, role pill and join date. The two demo roles were yellow, Admin was dark, and Shopper was grey. Searching Store Admin by name and the demo admin by email each returned one result. Admins and Shoppers each returned two. Both sort options were exercised. The fixture already appeared in name order under Newest first, so switching to Name (A–Z) left the visible order the same. [Users](../evidence/Q19-9-23-users.jpg).
- **9.23 step 4 ✅ Demo scope.** New and Update Product showed the same field labels and Specs group. Edit had the current values and two stored images. Selecting a local catalog image showed a preview and the replacement help text. Reload cleared that selection before the name-only save attempt. Saving `QA-TEST Q19 Google Pixel 9a` returned HTTP 403 with the read-only toast, and the catalog still showed Google Pixel 9a. [New](../evidence/Q19-9-23-new-product.jpg), [Edit](../evidence/Q19-9-23-update-product.jpg), [preview](../evidence/Q19-9-23-image-preview.jpg), [403 result](../evidence/Q19-9-23-product-save-refused.jpg).
- **9.23 step 5 ✅.** At 375 px, Orders and Users rendered labeled cards. Order detail stacked its stepper, customer, items, payment and status sections. None of the three pages had horizontal document overflow. Reduced motion disabled the active step's `step-pop` animation. [Orders mobile](../evidence/Q19-9-23-orders-mobile.jpg), [detail mobile](../evidence/Q19-9-23-order-mobile.jpg), [Users mobile](../evidence/Q19-9-23-users-mobile.jpg).

## Test data created (for cleanup)

None during Q19. The QA review created in Q18 was discarded when the emulators stopped.

## Needs the owner

The writable-admin branches of the status update and product save checks require an authorized writable local session. Stripe 3.7 was skipped as requested.
