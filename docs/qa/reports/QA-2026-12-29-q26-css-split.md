# QA report: Q26 CSS split parity, 2026-12-29

**Queue line:** Q26 · 9.24, then 1.1, 3.1, 6.1 at 375 × 812 on the emulators · built in 503def5.
**Build:** revamp at fe712cf (includes 53a565e and Q26/Q27 refactors). **Tester:** Codex.
**Where:** http://localhost:5173, default-port demo-phone-alone Firebase emulators, Playwright Chromium; 1280 × 900 and 375 × 812; reduced-motion repeat.
**Test data/accounts used:** npm run seed: 24 phones, Shopper demo and Admin demo. No live site accessed.
**End state:** Browser signed out, cart emptied, viewport restored and reduced motion reset. Shared run cleanup is recorded in Q27. Only QA documents/evidence changed. Emulator launcher stopped after both runs; port 5173 retained as explicitly instructed.

## Summary

| Result | Count |
|---|---:|
| ✅ Pass | 2 |
| ❌ Fail (finding) | 2 |
| ⛔ Blocked | 0 |
| ⏭ Skipped (human) | 0 |

## Findings

- [F-013](../findings/F-013.md), minor: All phones starts below the first mobile screen (6.1). Introduction by the CSS split is not established.
- [F-014](../findings/F-014.md), major: All Products has page-level horizontal overflow (9.24); its table also scrolls correctly internally.
- No findings had status fixed before the run; F-001–F-012 were already verified.

## Results per check

| Check | Result | Evidence and observations |
|---|---|---|
| 9.24 | ❌ F-014 | Home, Pixel 9a, empty/filled Cart, Shipping, Login, quiz, Dashboard and All Products inspected at desktop and phone sizes, including reduced motion. Rooms, colors, forms, cart controls and stat cards were styled; no missing CSS. Mobile All Products exposes blank page space sideways. [Home](../evidence/Q26-1280-home.png), [mobile product](../evidence/Q26-375-google-pixel-9a.png), [Shipping](../evidence/Q26-375-shipping.png), [quiz](../evidence/Q26-375-find.png), [Dashboard](../evidence/Q26-1280-dashboard.png), [mobile Dashboard](../evidence/Q26-375-dashboard.png), [Login with reduced motion](../evidence/Q26-375-login-reduced.png). |
| 1.1 | ✅ | Signed-out Home has the logo, search, cart and login, rooms hero, Filters, 24 found, eight complete cards and pages 2/3. Rooms remain two per row on phones. [Mobile Home](../evidence/Q26-375-home.png). |
| 3.1 | ✅ | Pixel 9a quantity 2 → 3 → 2 gives $998.00 → $1,497.00 → $998.00, one cart line, correct unit count and reload persistence. Mobile minus/count/plus/trash controls are separate and operable. Repeated with settled-state waits in the shared Q27 session: [mobile cart](../evidence/Q27-375-cart-two-units.png). |
| 6.1 | ❌ F-013 | Home/product/cart have no sideways page overflow; the header uses two rows, filters stack and cart controls do not overlap. However, All phones begins at y=897.72 in an 812 px viewport. [First-screen failure](../evidence/F-013-home-first-screen.png). |

Compared qualitatively with the latest relevant passing reports: Q6 catalog/cart smoke, Q7–Q15 current catalog/product/quiz/dashboard/profile, Q22 toolbar, and the Q5 mobile Home/cart screenshots. These references span earlier feature sets and are not a matching pixel baseline. Both refactors are already in HEAD; this run does not isolate Q26 from Q27 or prove byte-identical built CSS. Expected Q27 wording/format changes were not filed as bugs.

After the emulators were ready and seeded, routine page browsing produced no unexpected console errors, page exceptions or CSS/JS 404s. Startup requests made before the API was ready were excluded. Expected negative-case HTTP responses from Q27 are itemized there.

## Test data created (for cleanup)

- Browser-only cart items removed through the app; no Q26 server records created.
- Shared Q27 records were removed through app dialogs. No seeded product/user was deleted.
- Reduced motion and viewport restored. Port 5173 was not stopped.

## Needs the owner

Review F-013 and F-014. Decide whether the first-screen catalog requirement should still apply with the additional filters. Session model/reasoning selection could not be verified as 6.1 sol / Medium.
