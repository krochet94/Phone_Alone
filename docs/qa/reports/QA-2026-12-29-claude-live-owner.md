# QA report: live owner checks (6.4, 7.3 demo part, 7.4, 8.3), 2026-12-29

**Build:** hosting `b136cd4`, functions `44eb45f`. **Tester:** Claude (Carl asked). **Where:** built-in browser on https://phonealone.web.app, 1366 × 860 and 375 × 812; `gcloud logging read` (read-only).
**Accounts:** only the public one-click "Shopper demo" / "Admin demo" buttons. No password typed; the real admin (`admin1@`) was not used.

| Check | Result |
|---|---|
| 8.3 Demo account on the live site | ✅ One-click Shopper demo signs in. `/me` shows "Demo account: profile changes are off", no Edit Profile / Change Password, 5 orders, 3 reviews marked "Only you see this", read-only address. Checkout reaches `/payment` and stops at "Payments are not configured". `demoReset` logs one line of counts every hour (11:12–15:12 UTC), no emails or names. |
| 7.3 Admin on the live site | ◐ Demo-admin part ✅: dashboard (Revenue $20,698.90, 25 orders, 4 users, low stock list), All Products (24, toolbar wraps at 822 px), Orders (25), Users (real accounts masked `a***@`, `c***@`). "Mark as Shipped" on #DEMO-1 → `PUT /admin/order/sample-demo-1` 403 + toast, nothing changed. Real-admin stock save not run (needs Carl's password). |
| 7.4 Kill switch wiring | ◐ `billingKillSwitch` logged "Budget check: 0 USD is under the 10 cap." on 2026-12-28, so the budget reaches the topic. The budget itself could not be listed (Budget API disabled; not enabled). |
| 6.4 Overall look | ✅ (Claude's read; final say is Carl's) Desktop home: hero, filters, chips, room cards line up. Phone product page: header fits, 360° badge, room render, price and Add to Cart above the fold. |

## Notes (not findings)
- The payment page tells visitors to "Set VITE_STRIPE_PUBLISHABLE_KEY…": developer wording on a public page. The hero also says "check out with Stripe" while checkout is off.
- The demo cart in the browser pane still holds one Pixel 9a (local only; the hourly reset doesn't touch carts).

## Test data created
None on the server (the refused status change made no write).
