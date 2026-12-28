# QA report: Q24 Stripe flag, emulator guard and live checkout, 2026-12-29

**Queue line:** Q24 · 3.8 live flag, then 3.6 on emulators. Owner additionally authorized one live 3.7 test checkout for this run.

**Build:** local `revamp` at `bb2a81e`. **Tester:** Codex.

**Where:** https://phonealone.web.app and localhost:5173 with seeded demo-phone-alone emulators, Playwright profile B.

**Test data/accounts used:** Shopper demo, Google Pixel 9a quantity 1, QA-TEST shipping address and city. Only the owner-specified Stripe test card was used.

**End state:** Local session signed out. Started emulator and Vite process trees stopped, listener ports free. Live session retained, with the unpaid phone still in the cart. No second payment submission or order attempt.

## Summary

| Result | Count |
|---|---:|
| ✅ Pass | 2 |
| ❌ Fail (finding) | 1 |
| ⛔ Blocked | 0 |
| ⏭ Skipped (human) | 0 requested |

## Findings

- F-012 (major), live payment/process rejects an unsupported payment_method_types parameter.

## Results per check

- **3.8 ✅.** One curl request to /api/health returned success=true and payments=true.
- **3.6 ✅.** On freshly seeded emulators, signed in with Shopper demo, added Pixel 9a and followed shipping and confirm to payment. The page displayed “Payments are not configured” and no card form. [Emulator page](../evidence/Q24-3-6-payments-off.png).
- **3.7 ❌ F-012.** Signed in with the one-click Shopper demo button. Cart contained exactly one Pixel 9a at quantity 1. Stock before payment was 17. Confirm showed $499 subtotal plus $24.95 tax, total $523.95. Payment page explicitly displayed test mode. Entered only the authorized 4242 test card with future expiry and test CVC, then clicked Pay once. POST /api/v1/payment/process returned HTTP 400 with the unsupported-parameter message. No order success page or order/new request followed. My Orders showed five existing demo orders and no new checkout order. Pixel stock remained 17. **Order ID: none created or returned.** [Failure](../evidence/F-012-live-payment-failed.png), [orders](../evidence/Q24-live-orders-after.png), [network response](../evidence/Q24-payment-error.txt).
- Live console reported one HTTP 400 failed-resource error. No JavaScript page error was observed. An initial stale local emulator session produced an Auth refresh error while being dropped. The local page subsequently loaded and checkout reached the expected payments-off page.

## Test data created (for cleanup)

No checkout order created. QA-TEST shipping values were entered for this test. One unpaid phone remains in the live browser cart. No admin or account data changes were made.

## Needs the owner

Fix F-012 before authorizing another checkout. Stripe Dashboard verification was not performed because the payment failed before order creation. Session model identifies as 6.1 sol, but reasoning effort cannot be verified.
