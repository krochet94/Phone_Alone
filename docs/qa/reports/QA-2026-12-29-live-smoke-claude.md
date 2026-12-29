# QA 2026-12-29: live smoke 7.1 after the hosting deploy (run by Claude at Carl's request)

Build: hosting from `98ee604`, api from `41350ae`. Live site https://phonealone.web.app, built-in browser (read-only; nothing written).

| Check | Result | Notes |
|---|---|---|
| 7.1 step 1: home page | PASS | "24 found"; all 8 room images in the first page loaded (none broken). |
| 7.1 step 1: Infinix Hot 50 Pro+ page | PASS | Heading "Infinix Hot 50 Pro+", $179.00, both room views (`-back`, `-front`) loaded, 360° view button. No console errors. |
| 7.1 step 2: add to cart, `/cart` | BLOCKED | The browser pane was signed in as Demo Admin (the owner's session), and admins can look but not buy (expected: "Viewing as admin" note). I didn't sign that session out. Cart behaviour is unchanged since the refactor deploy; covered by frontend tests and Q27 (3.1, 3.2). |
| 3.9 on live (Order success image) | PASS (files) | `/images/rooms/nothing-phone-3a-front.webp` returns 200 `image/webp`; the deployed `OrderSuccess-*.js` chunk references it and no checked bundle mentions freepngimg.com. |

Findings: none.
