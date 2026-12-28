# QA report: Q17 admin products and menu, 2026-12-28

**Queue line:** - [done → reports/QA-2026-12-28-q17-admin-products.md] Q17 · 9.21, then 9.19 · built in 06d9d7f · admin All Products table (picture, stock bar, rating, reviews; search, brand, sort, low-stock toggle; Edit / View in store / Reviews / Delete).

**Build:** `revamp` at `c98b08b`. **Tester:** Codex.

**Where:** Built-in Codex browser, desktop and 375 × 812, at `http://localhost:5173` on the `demo-phone-alone` emulators. Used the handoff Functions launcher with the temporary config directory.

**Test data/accounts used:** Seeded Demo Admin, Demo Customer and 24 catalog phones.

**End state:** Viewport and reduced motion reset. Desktop menu unfolded. Local session and servers retained for Q18.

## Summary

| Result | Count |
|---|---:|
| ✅ Pass | 1 |
| ❌ Fail (finding) | 1 |
| ⛔ Blocked | 1 substep |
| ⏭ Skipped (human) | 0 queued |

## Findings

- [F-011](../findings/F-011.md) (minor). The closed Sort control clips the selected option at 375 px (9.21 step 5).
- Re-test: [F-008 verified](../findings/F-008.md) for both demo roles at 320, 375, 390 and 830 px.

## Results per check

- **9.21 ❌ F-011.** All 24 phones loaded with pictures, brand, prices, stock bars and Low/Out labels, ratings and review counts. One `GET /api/v1/admin/products` returned 200 on a direct open. The clay New product icon animated on hover. Pixel search and Google each showed two matches. Low stock showed five, matching the Products badge. All six sorts reordered the filtered set. An unmatched query showed the empty state, and Clear filters restored all 24. Pixel 9a opened the populated edit form, its store page in a new tab, and its preselected review feed. Cancel on the product delete dialog left the product in place. At 375 px the table scrolled inside its card and the reduced-motion stock bars stayed still. The closed Sort control clipped the selection. [Table](../evidence/Q17-9-21-products.jpg), [delete dialog](../evidence/Q17-9-21-delete-dialog.jpg), [mobile](../evidence/Q17-9-21-mobile.jpg).
- **9.21 step 4 ⛔ Confirm product deletion.** The product was a seeded fixture. The project allows confirming deletion only on a QA-TEST record created by the tester. The demo-admin 403 for deleting a product was therefore unverified.
- **9.19 ✅.** The active menu highlight followed navigation and stayed on Products while editing. Products showed five low-stock phones and Orders showed one order to ship. Hover titles explained those counts. The seed had zero 1–2 star reviews, so the positive Reviews badge was unexercised. All five icons animated on hover, and the folded rail persisted through reload and unfolded on demand. The account menu showed “Signed in as admin” and Log out. At 375 px the menu was a horizontally scrollable tab row above the page. Reduced motion stopped the icon animations and transform transitions. [Desktop](../evidence/Q17-9-19-admin-menu.jpg), [folded](../evidence/Q17-9-19-folded.jpg), [mobile](../evidence/Q17-9-19-mobile-tabs.jpg).

## Test data created (for cleanup)

None.

## Needs the owner

A disposable QA-TEST product and an authorized creation path are needed to verify the demo-admin delete refusal.
