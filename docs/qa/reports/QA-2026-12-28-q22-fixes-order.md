# QA report: Q22 fixed findings and writable order status, 2026-12-28

**Queue line:** - [done → reports/QA-2026-12-28-q22-fixes-order.md] Q22 · re-test F-011 (9.21 step 5 at 375, 768, 1024, 1280 px) and F-007 (1.4), then 9.23 step 2 writable branch: run `npm run qa:order`, open the printed `qa-test-…` order, "Mark as Shipped" as the demo admin (403), then as `admin@phonealone.test` (stepper moves, Processing badge drops by one) · built in da0feea, 6ec8fdd · toolbar wraps by its own width; QA order script.

**Build:** `revamp` at `d7e452b`. **Tester:** Codex.

**Where:** Playwright profile B at `http://localhost:5173`, local `demo-phone-alone` Firebase emulators. Required ports were free. Started the handoff emulator launcher, seeded with `npm run seed`, then started `npm run dev`. The launcher retained its temporary Functions config directory so the seeded demo UIDs applied.

**Test data/accounts used:** Seeded Demo Admin and Store Admin (`admin@phonealone.test`), 24 phones, and the QA order created by the authorized `npm run qa:order` script.

**End state:** Signed out locally. Catalog filters reset, viewport restored to 1280 × 900. Stopped both process trees started for this run. Required listener ports were free afterward. The emulator-only QA order was discarded on shutdown.

## Summary

| Result | Count |
|---|---:|
| ✅ Pass | 3 |
| ❌ Fail (finding) | 0 |
| ⛔ Blocked | 0 |
| ⏭ Skipped (human) | 0 queued |

## Findings

- F-011 verified. Both requested sort labels fit at all four widths and toolbar controls stayed within the card.
- F-007 verified. The revised 1.4 setup and reset work against the seed.
- No new findings.

## Results per check

- **9.21 step 5 / F-011 ✅.** As Demo Admin, opened All Products and selected “Stock: lowest first” and “Name (A–Z)” at each width. Controls wrapped within the toolbar, with no toolbar scroll overflow. Sort text had sufficient usable width for the full selected label. Screenshots record both selections at every width.

| Viewport width | Sort width | Usable text width | Stock label width | Evidence |
|---|---:|---:|---:|---|
| 375 | 270 px | 222 px | 129 px | [Stock](../evidence/Q22-F-011-375-stock.png), [Name](../evidence/Q22-F-011-375-name.png) |
| 768 | 204 px | 156 px | 129 px | [Stock](../evidence/Q22-F-011-768-stock.png), [Name](../evidence/Q22-F-011-768-name.png) |
| 1024 | 194 px | 146 px | 129 px | [Stock](../evidence/Q22-F-011-1024-stock.png), [Name](../evidence/Q22-F-011-1024-name.png) |
| 1280 | 212 px | 164 px | 129 px | [Stock](../evidence/Q22-F-011-1280-stock.png), [Name](../evidence/Q22-F-011-1280-name.png) |

- **1.4 / F-007 ✅.** Signed out, selected Apple and “16 GB+” RAM. The empty state displayed “No phones match these filters.” Clear filters restored All brands, Any rating, Any RAM/storage/battery and “24 found.” [Empty state](../evidence/Q22-F-007-empty.png).
- **9.23 step 2 ✅.** `npm run qa:order` created `qa-test-1798472243760` in Processing for the seeded shopper, with address `QA-TEST 1 Main St`. Demo Admin's Mark as Shipped returned HTTP 403, showed the read-only toast, and left Processing active. Store Admin saw the QA address and the Orders badge at two. Mark as Shipped returned HTTP 200, made Shipped the current step with a date, left Mark as Delivered as the sole forward action, and reduced the Orders badge to one. Reload preserved Shipped. [Demo refusal](../evidence/Q22-order-demo-403.png), [writable before](../evidence/Q22-order-admin-before.png), [Shipped and badge](../evidence/Q22-order-admin-shipped.png).

## Test data created (for cleanup)

- `qa-test-1798472243760`, changed from Processing to Shipped. Discarded when the emulators stopped.
- No app settings changed beyond temporary viewport sizing and filter selections, which were restored.

## Needs the owner

Nothing for Q22. Model identifies as 6.1 sol. The session cannot verify the reasoning-effort setting.
