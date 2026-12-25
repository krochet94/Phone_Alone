# QA report: Q5 local re-check, 2026-12-25

**Queue line:** - [done → reports/QA-2026-12-25-q5-recheck.md] Q5 · re-test F-001–F-006, then 1.1, 2.1, 3.3, 3.5, 3.6, 5.1, 5.4 (now including the QA-TEST delete, allowed by rule 6), 6.1 at 375 × 812 on the emulators · built in ae695fa · Q4 fixes: mobile cart "+" (F-003), step bar on the payments-off page (F-005), checklist updated to the rooms design (F-001, F-002, F-004, F-006).

**Build:** `revamp` at `a50ef82` with fixes in `ae695fa`. **Tester:** Codex.

**Where:** Vite at `http://localhost:5173`, Firebase Emulator Suite project `demo-phone-alone`, and the built-in Codex browser at 1320 × 900 and 375 × 812.

**Test data/accounts used:** The 11 seeded phones and reviews, seeded shopper and admin, two seeded iPhone units in the test cart, the previously saved QA shipping address, and one `QA-TEST Phone` record. The owner signed in for the first shopper run and then authorized use of the seeded local accounts.

**End state:** Browser viewport restored, local sessions signed out, cart emptied, QA product deleted through the admin app, and Q5 processes stopped.

## Summary

| Result | Count |
|---|---:|
| ✅ Pass | 8 |
| ❌ Fail (finding) | 0 |
| ⛔ Blocked | 0 |
| ⏭ Skipped (human) | 0 |

The counts cover Q5’s eight checklist checks. The six finding re-tests ran first and are recorded separately below.

## Findings

No new findings. All six fixed findings were verified.

| Finding | Re-test |
|---|---|
| [F-001](../findings/F-001.md) | ✅ The home page matched the revised rooms checklist. |
| [F-002](../findings/F-002.md) | ✅ The product showed the APPLE caption and the expected details and review. |
| [F-003](../findings/F-003.md) | ✅ At 375 × 812, minus, plus and trash were distinct touch targets. |
| [F-004](../findings/F-004.md) | ✅ Checkout returned to Shipping and marked its dark purple badge as current. |
| [F-005](../findings/F-005.md) | ✅ Confirm order on the payments-disabled page returned to `/order/confirm`. |
| [F-006](../findings/F-006.md) | ✅ The dashboard matched the updated palette, counts and text colors. |

## Results per check

- **1.1 ✅** The signed-out home showed the header controls, rooms hero, Filters beside it on desktop, All phones, 11 found, eight complete cards and page 2. [Desktop home](../evidence/Q5-1-1-home.jpg)
- **2.1 ✅** The iPhone showed the APPLE caption, $1,170.00 price, stock, Gadget Hub seller, the expected 8 GB / 128 GB / 6.1″ specs, both gallery views and the seeded shopper’s full five-star review. [Product detail](../evidence/Q5-2-1-product.jpg)
- **3.3 ✅** Checkout sent the signed-out shopper to `/login?redirect=shipping`. Sign-in returned to `/shipping`. Shipping had a filled dark purple badge marked `aria-current="step"`. Confirm order and Payment were grey. [Shipping step bar](../evidence/Q5-3-3-shipping.jpg)
- **3.5 ✅** Shipping on confirmation reopened the form with saved values. Confirm order on the payments-disabled page returned to `/order/confirm`. [Payment step bar](../evidence/Q5-3-5-payment.jpg)
- **3.6 ✅** Proceed to Payment opened “Payments are not configured” at `/payment`. No card fields or form were present. [Payment page](../evidence/Q5-3-5-payment.jpg)
- **5.1 ✅** Dark sidebar, five cards and expected colors. Products 11, Orders 0, Users 2, Out of Stock 1 and Total Amount $0. Card text was readable, and the site footer was absent. [Admin dashboard](../evidence/Q5-5-1-dashboard.jpg)
- **5.4 ✅** The chooser used `image/*` and the uploaded image rendered. The $99 QA phone with stock 3 appeared in the admin list and storefront. The row exposed “Edit QA-TEST Phone” and “Delete QA-TEST Phone.” After deleting the exact record created in this run, the row disappeared and the storefront returned to 11 results. [Admin before](../evidence/Q5-5-4-admin-created.jpg), [storefront before](../evidence/Q5-5-4-storefront-created.jpg), [admin after](../evidence/Q5-5-4-admin-deleted.jpg), [storefront after](../evidence/Q5-5-4-storefront-deleted.jpg)
- **6.1 ✅** Home, product and cart had no horizontal scroll at 375 × 812. The mobile header used two rows, filters stacked, phone rooms were two per row, and the All phones heading started in the first viewport. Minus, count, plus and trash aligned without overlap. Plus and minus changed quantity 2 → 3 → 2. Trash opened the confirm dialog. [Mobile home](../evidence/Q5-6-1-mobile-home.jpg), [mobile cart](../evidence/Q5-6-1-mobile-cart.jpg)

The first admin dashboard load stayed on “Loading…” while the Functions emulator started workers and logged a denied secret lookup for the demo project. The dashboard loaded after one reload. The Q5 check confirmed the expected counts after the requests settled.

## Test data created (for cleanup)

- `QA-TEST Phone` (ID `k2N8gKah477gkm52N3Uh`) was deleted in the local admin UI and its absence was verified in both lists.
- The temporary cart was emptied and the previously saved QA address was reused.
- The browser viewport override was reset, and only the Vite and emulator process trees started for Q5 were stopped.

## Needs the owner

Nothing.
