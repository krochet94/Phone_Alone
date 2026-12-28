# QA report: Q21 demo checklist role separation, 2026-12-28

**Queue line:** - [done → reports/QA-2026-12-28-q21-role-ticks.md] Q21 · re-test F-009 (9.16 steps 1–4: Shopper demo opens a 360° view, then Admin demo in the same browser sees 0 ticks until it does things itself; log back in as Shopper demo and the 360° tick is still there) · built in 7b8faa4 · demo checklist ticks per role.
**Build:** revamp at 14482a7. **Tester:** Codex.
**Where:** localhost:5173, seeded emulators, Playwright profile B at 1280 × 900.
**Test data/accounts used:** Demo Customer and Demo Admin.
**End state:** Local account signed out, servers stopped after testing.

## Summary

| Result | Count |
|---|---:|
| ✅ Pass | 1 |
| ❌ Fail (finding) | 0 |
| ⛔ Blocked | 0 |
| ⏭ Skipped (human) | 0 |

## Findings

F-009 verified. [Initial admin checklist](../evidence/F-009-admin-retest.png).

## Results per check

- 9.16 steps 1–4 ✅ Shopper opened Pixel 9a's 360° viewer. After switching to Admin demo, the admin's 360° item was unticked. Dashboard landing independently marked its dashboard item, so the fresh admin displayed 1/5. Subsequent admin visits earned order and edit ticks. Opening the viewer as admin then ticked the admin's 360° item. Switching back to shopper preserved the shopper's tick. [Admin own tick](../evidence/Q21-admin-own-360.png), [shopper retained](../evidence/Q21-shopper-retained.png).
- Admin storefront displayed Viewing as admin. Account menu contained Signed in as admin and Log out. Cart, wishlist, shopper orders and profile routes redirected to Dashboard. A shopper order URL redirected to the corresponding admin order URL.

## Test data created (for cleanup)

None. Role progress earned during the checks remains in the QA browser profile.

## Needs the owner

Nothing for Q21. A literal zero-tick dashboard expectation in the queue differs from the checklist behavior, since landing on Dashboard earns its own tick. This does not reproduce F-009.
