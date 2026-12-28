# QA report: Q23 admin clay icon sizes, 2026-12-28

**Queue line:** - [done → reports/QA-2026-12-28-q23-admin-icons.md] Q23 · re-test F-010 (9.20: each `/images/admin/*.webp` under 10 KB, icons look the same) · built in 7d76629 · admin icon strips at WebP quality 80.

**Build:** `revamp` at `af163d0`. **Tester:** Codex.

**Where:** Playwright profile B, localhost:5173 on seeded `demo-phone-alone` emulators, desktop 1280 × 900 and phone 375 × 812. Pull reported already up to date. Standard ports were free. Used the handoff emulator launcher with its temporary Functions config directory, then seed and Vite.

**Test data/accounts used:** Seeded Demo Admin and 24 phones.

**End state:** Signed out. Menu unfolded, reduced-motion and viewport overrides cleared. Stopped the Vite and emulator process trees started for this run. Required listener ports were free.

## Summary

| Result | Count |
|---|---:|
| ✅ Pass | 1 |
| ❌ Fail (finding) | 0 |
| ⛔ Blocked | 0 |
| ⏭ Skipped (human) | 0 queued |

## Findings

F-010 verified. No new findings.

## Results per check

- **9.20 ✅.** Captured the browser's image response bodies on Dashboard and All Products. All six sprites returned HTTP 200 once and were under the stricter 10,000-byte limit. Dashboard 7,916 B, Products 6,250 B, Orders 8,680 B, Users 8,884 B, Reviews 9,128 B, New product 8,194 B. [Network evidence](../evidence/Q23-icon-network.txt).
- The pastel bar chart, phone, box, people and star were visible, sharp and uncropped on the dark menu and active highlight. Each menu icon ran its sprite loop for more than two seconds under hover, changed frames repeatedly, and returned to position zero with animation disabled when the pointer left. Tabbing through all five links also activated their loops. New product's phone-and-plus icon cycled frames under hover. All six icon elements had `aria-hidden=true`. [Dashboard](../evidence/Q23-dashboard.png), [New product](../evidence/Q23-new-product.png).
- Icons stayed centered in the folded menu and phone tab row. Reduced motion held all six icons at position zero with animation set to none while hovered. Restoring normal motion resumed the New product loop. [Folded](../evidence/Q23-folded.png), [phone](../evidence/Q23-mobile.png).

## Test data created (for cleanup)

None. Demo checklist progress earned by navigation remains in the QA browser profile.

## Needs the owner

Nothing for Q23. Push was explicitly authorized by the user for this run.
