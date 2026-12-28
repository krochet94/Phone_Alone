# QA report: Q20 writable admin and fixed findings, 2026-12-28

**Queue line:** - [done → reports/QA-2026-12-28-q20-writable-admin.md] Q20 · re-test F-011 (9.21 step 5 at 375 × 812 and 768 px) and F-007 (1.1–1.4, 2.1, 5.1–5.3 against the seed), then the writable-admin branches as `admin@phonealone.test` (setup in CHECKLIST "How to read a check"): 5.4 (creates `QA-TEST Phone`), 9.21 step 4 (confirm Delete on it: demo admin 403, then admin), 9.22 step 5 (delete your own QA-TEST review), 9.23 steps 2 and 4 · built in a248fb2, 2132d1e · phone product toolbar one control per row; checklist uses the seed accounts, 24 phones and the current dashboard.
**Build:** revamp at 14482a7. **Tester:** Codex.
**Where:** localhost:5173, seeded demo-phone-alone emulators, Playwright profile B, 1280 × 900, 375 × 812 and 768 × 812.
**Test data/accounts used:** Demo Admin, Demo Customer, Store Admin and seeded catalog.
**End state:** Local account signed out. QA-created product and review removed through the app. Local servers stopped after the run.

## Summary

| Result | Count |
|---|---:|
| ✅ Pass | 10 |
| ❌ Fail (finding) | 2 |
| ⛔ Blocked | 1 |
| ⏭ Skipped (human) | 0 |

## Findings

- F-007 reopened. Check 1.4 requests a nonexistent 64 GB+ RAM option. [Filter evidence](../evidence/F-007-ram-retest.png).
- F-011 reopened. 375 px stacks correctly, but at 768 px Sort extends off the card and viewport. [375 px](../evidence/F-011-retest-375.png), [768 px](../evidence/F-011-retest-768-stock.png).

## Results per check

- 1.1 ✅ Catalog displayed 24 found, eight cards and three pages.
- 1.2 ✅ Apple returned two phones. Sixteen catalog brands listed.
- 1.3 ✅ Four-star minimum returned 19 phones.
- 1.4 ❌ F-007. RAM options stop at 16 GB+, so the specified empty-state setup cannot be performed.
- 9.21 step 5 ❌ F-011. Both requested sort selections fit at 375 px. The toolbar overflows its card and viewport at 768 px.
- 2.1 ✅ Pixel 9a showed Google, $499, two reviews, 4.5 average, 8 GB RAM, 128 GB storage, 6.3-inch display and seller Gadget Hub.
- 5.1 ✅ Current dashboard cards, revenue chart, status and low-stock panels matched the checklist.
- 5.2 ✅ Tab and Enter opened Products and Orders with solid focus outlines.
- 5.3 ✅ Create and Edit listed 22 brands ending in Others. Pixel 9a selected Google.
- 5.4 / 9.21 step 4 ✅ Created QA-TEST Phone with required specs, price 99, stock 3 and a local image. Demo creation returned 403, writable creation returned 201. Product appeared in the catalog and admin list with named Edit/Delete controls. Cancel preserved it. Demo delete returned 403. Writable delete returned 200 and removed it from admin and storefront. [Created product](../evidence/Q20-created-product.png).
- 9.22 step 5 ✅ Demo Customer posted a two-star “QA-TEST Q20 disposable review” on the QA product. Cancel preserved it. Demo Admin delete returned 403. Store Admin delete returned 200 and showed the empty-phone state. [Refusal](../evidence/Q20-demo-review-refused.png), [removed](../evidence/Q20-review-deleted.png).
- 9.23 step 4 ✅ Demo save returned 403. Store Admin renamed the QA product to QA-TEST Phone updated, returned 200 and navigated to All Products.
- 9.23 step 2 ⛔ Demo Mark as Shipped on sample-demo-1 returned 403. Writable update was blocked by CHECKLIST setup requiring a tester-created order for changes. No authorized way to create an order with payments unconfigured was established.

## Test data created (for cleanup)

Product Lo1ZBrvwQI0BziCvyUaO and its QA-TEST review were removed through app dialogs. No seeded record changed.

## Needs the owner

Fix F-007 and F-011. Provide an authorized QA-created Processing order for the writable status transition. The pull failed because origin has no revamp ref. Local HEAD already matched the requested 14482a7. Built-in browser was unavailable and profile A was occupied, so profile B was used. Model identifies as 6.1 sol, reasoning effort could not be verified.
