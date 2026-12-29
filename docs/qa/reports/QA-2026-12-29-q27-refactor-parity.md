# QA report: Q27 refactor parity, 2026-12-29

**Queue line:** Q27 · 9.25, then 3.1, 3.2, 3.5, 3.6, 8.1, 9.4, 9.15, 9.21 on the emulators, desktop and 375 × 812 · built in 8891dde.
**Build:** revamp at fe712cf. **Tester:** Codex.
**Where:** http://localhost:5173, default-port demo-phone-alone emulators, Playwright profiles A/B; 1280 × 900 and 375 × 812.
**Test data/accounts used:** seeded demo shopper/admin, shopper@phonealone.test and admin@phonealone.test; QA-TEST records below. Owner explicitly authorized local seeded logins and registrations during this session. No live site or payment used.
**End state:** QA user, product, review and order deleted through the app; user role restored before deletion; shopper default address restored; carts emptied; profiles signed out; viewport/reduced motion restored. Emulator launcher stopped after both runs. Port 5173 retained as instructed. Only docs/qa files changed.

## Summary

| Result | Count |
|---|---:|
| ✅ Pass | 7 |
| ❌ Fail (finding) | 2 |
| ⛔ Blocked | 0 |
| ⏭ Skipped (human) | 0 |

## Findings

- [F-014](../findings/F-014.md), major, shared with Q26: All Products has page-level horizontal overflow at 375 px. Table columns and its internal scroller are retained.
- No other functional failures. F-013 belongs to Q26's mobile Home criterion.

## Results per check

| Check | Result | Observations at desktop and 375 × 812 |
|---|---|---|
| 9.25 | ❌ F-014 | Search, brands, low-stock toggle, all six sorts and Clear filters work. Table retains columns/uppercase headings/stock bars/ratings/actions on phones but the whole page also scrolls sideways. Cart bounds stop at 1 and stock 3 on the QA phone. Two phones, quantity changes and Cancel/Remove work. Confirm prices: 2 × $499.00 = $998.00, Shipping $0.00, Tax $49.90, Total $1,047.90. Name label focuses name_field on Update Profile and Register. Both Avatar labels open the chooser; image preview changes; cancelling preserves it without errors. Registration succeeds. Writable QA-user role saves return to All Users; role restored. Admin demo saves show a refusal toast, stay on the edit page and leave role user after reload. [Role saved desktop](../evidence/Q27-1280-role-saved.png), [phone](../evidence/Q27-375-role-saved.png), [refusal](../evidence/Q27-375-demo-role-refused.png), [Update Profile preview](../evidence/Q27-375-update-avatar-preview.png), [Register preview](../evidence/Q27-375-register-avatar.png). |
| 3.1 | ✅ | Pixel 9a added at quantity 2. Header count 1; Units 2/$998.00. Plus gives 3/$1,497.00; minus restores 2/$998.00; reload retains it. [Desktop](../evidence/Q27-1280-cart-two-units.png), [phone](../evidence/Q27-375-cart-two-units.png). |
| 3.2 | ✅ | Remove confirmation empties the cart, shows Your cart is empty and header count 0. Shop phones opens Home. |
| 3.5 | ✅ | Shipping step link returns to the saved address. Confirm order on Payment opens /order/confirm at both widths. |
| 3.6 | ✅ | Payment is switched off here; Your cart is saved; Back to cart opens /cart; no card form or configuration variable names. [Desktop](../evidence/Q27-1280-payment.png), [phone](../evidence/Q27-375-payment.png). |
| 8.1 | ✅ | Demo profile and both direct update URLs show the profile-lock note; update pages offer Back to profile instead of forms. Forgot-password attempts show the same refusal and no Email sent message. Writable shopper still has Edit profile and Change password. |
| 9.4 | ✅ | Demo shows avatar, 5 orders/$3,930.15 spent/3 reviews, read-only address, three private reviews and latest three orders. Shopper address saves with Default address saved; fresh Shipping prefills QA-TEST Q27 New Street. Original address restored. [Demo profile](../evidence/Q27-375-demo-profile.png), [desktop address prefill](../evidence/Q27-1280-profile-address-prefill.png), [phone](../evidence/Q27-375-profile-address-prefill.png). |
| 9.15 | ✅ | Shopper Cancel preserves the second phone; Remove removes it via the store dialog. Product/order/review/user admin dialogs were exercised with Cancel first at both widths, then Delete on records made in this run. Removed no-such-phone cart entries show the expected toast and disappear. Signed-in checkout opens Shipping directly. No browser confirm dialog. |
| 9.21 | ❌ F-014 | One /api/v1/admin/products request on opening. 24 rows with room-color thumbnails, formatted prices, stock/Low/Out, ratings and four actions. Pixel search and Apple each show 2; low stock 5 matches badge; all sorts reorder correctly; no matches/Clear filters restores 24. Edit populates the form; store opens in a new tab; Reviews selects google-pixel-9a and loads its two reviews. Cancel keeps the product, demo deletion returns 403, writable deletion removes the QA phone. Mobile toolbar stacks and full Sort labels fit; reduced-motion stock bars have 0s transitions/no animation. Table scrolls internally, but page overflow fails. |

## Scope and diagnostics

- The payments-off page deliberately has no payable total/card form; comparing a Stripe payment-form total was not applicable with local keys absent. No payment was attempted. Confirmation arithmetic and formatting were checked on screen. [Confirm desktop](../evidence/Q27-1280-confirm.png), [phone](../evidence/Q27-375-confirm.png).
- Empty-catalog “No products yet.” was not forced: deleting seeded catalog records is forbidden. The filtered-empty state was exercised normally.
- Shipping intentionally prefers this browser's saved checkout address over the account default. For the default-address check only, the shippingInfo localStorage entry was backed up, removed, and restored; no whole-origin storage clear was used.
- Playwright pointer actions intermittently did not dispatch clicks to labels/fields. Label activation was repeated through DOM click; focus and chooser state were observed, and upload/cancel used the browser file-chooser tool. This is a tool limitation, not a claimed app failure.
- Console/network watched throughout after startup: no page exceptions or CSS/JS 404s. The only error-level responses were expected negative cases: two demo user-role PUTs and one demo product DELETE (403); two no-such-phone requests and one deleted QA-product cart refresh (404). Avatar cancellation produced no additional console error; Register cancellation produced no console messages.

## Test data created (for cleanup)

All deleted through app confirmation dialogs:

- QA-TEST Q27 Parity, qa-test-q27@phonealone.test, user K1Fl7UpFoN1VrrHYRrRfGIOkH7le. Role user → admin → user at each width before deletion.
- QA-TEST Q27 Phone, product dZvICuRN6m9wnWFf50h2, price $99/stock 3, local avatar image used as disposable product art.
- QA-TEST Q27 disposable review, posted by seeded shopper on that QA product; separately removed before product deletion.
- QA-TEST order qa-test-1798503077858, created by npm run qa:order; deleted without payment or status change.
- Shopper address restored to 88 Orchard Road, #12-04; other fields untouched. Avatar previews were not submitted for the seeded shopper.
- Browser cart entries removed; viewport/reduced motion restored; both profiles signed out. Seed catalog remains 24, dashboard Users 4 and Orders 25 after cleanup.

## Needs the owner

Fix F-014 and review Q26's F-013. No sign-in or cleanup is pending. Model/reasoning selection could not be verified as the standing 6.1 sol / Medium default.
