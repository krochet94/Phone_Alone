# QA report: Q16 admin clay icons, 2026-12-28

**Queue line:** - [done → reports/QA-2026-12-28-q16-admin-icons.md] Q16 · 9.20, then 9.19 step 3 · built in 5597244 · Blender clay icons in the admin menu and on the New product button (hover loop, reduced motion = still).

**Build:** `revamp` at `2ad832f`. **Tester:** Codex.

**Where:** Built-in Codex browser, 1280 × 900 and 375 × 812, at `http://localhost:5173` against the `demo-phone-alone` Firebase emulators. The Functions launcher used a temporary config directory so the seeded UIDs applied without changing the checkout's `.env.local`.

**Test data/accounts used:** Seeded Demo Admin and 24 phones.

**End state:** Reduced motion reset and admin menu unfolded at desktop width. The emulator and browser session remained available for the next queued check.

## Summary

| Result | Count |
|---|---:|
| ✅ Pass | 1 |
| ❌ Fail (finding) | 1 |
| ⛔ Blocked | 0 |
| ⏭ Skipped (human) | 0 |

## Findings

- [F-010](../findings/F-010.md) (minor) Three clay icon sprites exceed the 10 KB budget in 9.20.

## Results per check

- **9.20 ❌ F-010.** All five clay icons showed the eight-frame loop under pointer hover and animated under keyboard focus. Leaving restored the idle frame. New product showed the animated phone-and-plus icon. The icons stayed centered in the folded menu and phone tab row. Reduced motion held the sprite at its idle position even while hovered. Icons had `aria-hidden="true"`. Three response bodies exceeded 10,000 bytes. [Dashboard](../evidence/Q16-9-20-dashboard-icons.jpg), [New product](../evidence/Q16-9-20-new-product-icon.jpg), [phone tabs](../evidence/Q16-9-20-mobile.jpg), [response sizes](../evidence/Q16-9-20-icon-network.txt)
- **9.19 step 3 ✅.** The menu folded to a 76 px rail with icons and badge dots. Item titles supplied the labels and badge counts. Reload preserved the folded menu, and clicking Expand restored the labels. [Folded menu](../evidence/Q16-9-20-folded.jpg)

The 375 px screenshot also reproduces the clipped admin header already tracked in [F-008](../findings/F-008.md).

## Test data created (for cleanup)

None. Menu state and reduced motion were restored.

## Needs the owner

Nothing for this run.
