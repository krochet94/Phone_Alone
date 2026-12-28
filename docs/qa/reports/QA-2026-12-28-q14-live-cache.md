# QA report: Q14 live Hosting cache headers, 2026-12-28

**Queue line:** - [done → reports/QA-2026-12-28-q14-live-cache.md] Q14 · 9.18 on the live site after deploy · built in 07e17af · hosting cache headers (pages no-cache, hashed assets immutable).

**Build:** `revamp` at `f1c650b`. Live deploy at `44eb45f` according to [STATUS.md](../../../STATUS.md). **Tester:** Codex.

**Where:** `https://phonealone.web.app`, using `curl -sI` and the built-in Codex browser.

**Test data/accounts used:** Public homepage, Google Pixel 9a product page, catalog API headers, and the script referenced by the homepage. Session stayed signed out.

**End state:** The check used read-only requests and a normal browser reload.

## Summary

| Result | Count |
|---|---:|
| ✅ Pass | 1 |
| ❌ Fail (finding) | 0 |
| ⛔ Blocked | 0 |
| ⏭ Skipped (human) | 0 |

## Findings

No findings opened. All six existing findings had `verified` status.

## Results per check

- **9.18 ✅** `/` and `/product/google-pixel-9a` returned HTTP 200 with `Cache-Control: no-cache`. `/assets/index-CHo5TO7c.js` returned HTTP 200 with `public, max-age=31536000, immutable`. `/api/v1/products` returned HTTP 200 with `public, max-age=0, s-maxage=60`. A normal reload used the same script as the current live HTML and the catalog rendered “24 found.” The deploy had already finished when testing began, so this verified the current release and its reload behavior. [Captured headers](../evidence/Q14-9-18-live-headers.txt), [browser after reload](../evidence/Q14-9-18-live-reload.jpg)

Q14 ran while local entries were blocked at setup. Port 5173 served PhilOnce, and the Firebase emulator listeners belonged to `demo-philonce`. The PhoneAlone local entries remain queued.

## Test data created (for cleanup)

None. No browser settings were changed.

## Needs the owner

Nothing for Q14.
