# QA report: Q18 admin reviews, 2026-12-28

**Queue line:** - [done → reports/QA-2026-12-28-q18-admin-reviews.md] Q18 · 9.22, then 9.21 step 4 · built in 8a147b2 · admin reviews feed (phone picker with ?product=, star bars filter, search, sort, dates, demo flag, delete via store dialog).

**Build:** `revamp` at `5ee8c0a` (same app build as `c98b08b`). **Tester:** Codex.

**Where:** Built-in Codex browser, desktop and 375 × 812, at `http://localhost:5173` on the `demo-phone-alone` emulators.

**Test data/accounts used:** Seeded Demo Customer, Demo Admin and 24 catalog phones, plus the review below.

**End state:** Viewport and reduced motion reset. Admin session and servers retained for Q19.

## Summary

| Result | Count |
|---|---:|
| ✅ Pass | 1 |
| ❌ Fail (finding) | 0 |
| ⛔ Blocked | 1 partial check |
| ⏭ Skipped (human) | 0 queued |

## Findings

None.

## Results per check

- **9.22 ✅ Demo scope.** One `GET /api/v1/admin/reviews` returned 200 on opening. The feed showed 32 cards, four marked “Demo, hidden from shoppers.” The public average matched 4.4 when computed from the 28 public review cards. Cards showed the phone and edit link, brand, reviewer and comment, rating and formatted date. The QA-created two-star review had a red edge, the other sampled cards had yellow edges, and the Reviews badge showed one low-rated review. The 24-phone picker showed alphabetical names and review counts. Selecting Pixel 9a set `?product=google-pixel-9a` and showed two reviews. All phones cleared the URL filter. Searching Demo Customer showed four results, and searching “moderation” showed the QA review. All five sorts changed the ordering as expected. The two-star button narrowed the list to the QA review and toggled back, and All stars reset the filter. From Products, the Pixel 9a Reviews link preselected that phone. Sony Xperia 1 VII showed “No reviews for this phone yet.” and Clear filters. The summary stacked above the feed at 375 px, Delete sat under the text, and reduced motion kept the cards and bars still. [Feed](../evidence/Q18-9-22-reviews.jpg), [empty phone](../evidence/Q18-9-22-empty-phone.jpg), [mobile](../evidence/Q18-9-22-mobile.jpg).
- **9.22 step 5 ✅ Demo scope.** Cancel on the QA-created review left it visible. Confirming the delete under Demo Admin returned HTTP 403, showed “Demo admin is read-only: changes are off,” and left the review visible. The browser used the read-only demo account throughout the admin checks. The seeded reviews were all dated, so the “No date” fallback was unexercised. [403 result](../evidence/Q18-9-22-demo-delete-result.jpg).
- **9.21 step 4 ⛔ Product delete confirmation.** Repeat Edit, View in store (new tab), Reviews (preselected Pixel 9a), and Delete → Cancel passed. Confirming the seeded product deletion remains blocked by the QA-created-record rule.

## Test data created (for cleanup)

- Two-star Nokia G42 5G review by Demo Customer: `QA-TEST Q18 review moderation and search fixture.` It will be discarded when this emulator session stops.

## Needs the owner

A disposable QA-TEST product and an authorized creation path are needed for product delete confirmation. The checklist's real-admin review deletion case requires an authorized writable admin session and a QA-created review.
