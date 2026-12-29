# QA 2026-12-29: live smoke 7.1 and admin 7.3 after the hosting deploy (run by Claude at Carl's request)

Build: hosting from `98ee604`, api from `41350ae`. Live site https://phonealone.web.app, built-in browser. 7.1 read-only; 7.3 wrote one stock value and set it back (Carl's OK).

| Check | Result | Notes |
|---|---|---|
| 7.1 step 1: home page | PASS | "24 found"; all 8 room images in the first page loaded (none broken). |
| 7.1 step 1: Infinix Hot 50 Pro+ page | PASS | Heading "Infinix Hot 50 Pro+", $179.00, both room views (`-back`, `-front`) loaded, 360° view button. No console errors. |
| 7.1 step 2: add to cart, `/cart` | PASS | First try blocked (pane signed in as Demo Admin, which can't buy). After logging Demo Admin out: "Add to Cart" on the Infinix, `/cart` lists Infinix Hot 50 Pro+ $179.00 (next to a Pixel 9a already in that browser's cart). The one-click demo sign-in had not finished, so this ran as a visitor; the cart is local either way. No console errors. |
| 7.3 real admin (`admin1@`, Carl signed in himself) | PASS | Header "Store Admin". Dashboard (revenue $21,222.85, 26 orders, 4 users), All Orders (26), All Users (4), All Products load. Infinix stock 30 → 29 "Save changes" → back on All Products; API (cache-busted) 29. Set back to 30: admin list and API show 30. The plain product URL kept 29 for up to 60 s (`s-maxage=60`, `X-Cache: HIT`), as designed. Two console 400s from an earlier page load in that tab (likely the sign-in attempts); none during the checks. |
| 3.9 on live (Order success image) | PASS (files) | `/images/rooms/nothing-phone-3a-front.webp` returns 200 `image/webp`; the deployed `OrderSuccess-*.js` chunk references it and no checked bundle mentions freepngimg.com. |

Findings: none.
