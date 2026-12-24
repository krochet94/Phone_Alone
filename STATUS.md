# STATUS: Phone_Alone revamp (2026-12-24)

`main` on GitHub = `d6f6f61` (pushed 2026-12-16 at Carl's request, fast-forward from `revamp`). CI green on `d6f6f61`. Work continues on `revamp`; push only when Carl says so.

## Decisions
- All-Firebase on Blaze: Hosting + Cloud Function `api` (Express 5, asia-southeast1, max 3 instances), Firestore, Auth, Storage, Stripe PaymentIntents. Details: README.
- The API owns the brand list (`GET /api/v1/brands`; `brands` in `/products` = brands in stock).
- QA: Claude builds, Codex tests (`AGENTS.md`, `docs/qa/`). Map for Claude: `CLAUDE.md`.

## Done (2026-12-16, portfolio pass)
- **Frontend tests:** Vitest + Testing Library + axe-core, 42 tests (catalog, filters, cart, login, route guards, header/search, shipping, interceptor). In CI.
- **Accessibility:** skip link + `main`, labelled filters/search, real buttons for quantity and cart delete, keyboard star picker, aria-labels on icon buttons, visible focus rings, accessible checkout steps, dashboard card contrast.
- **UI refresh:** new theme (dark header, green brand, card grid, hero, filters always visible, empty states, US-dollar formatting), system font (dropped the third-party "Amazon Ember" font).
- **Brands from the API:** Home filter and admin forms no longer hard-code brands.
- **Bugs fixed:**
  - "N+ stars" filter sent N×2, so 3+ stars matched nothing
  - review stars drawn at a quarter of their value
  - a dead saved session broke every API call
  - shipping saved country "undefined"
  - checkout step link went to `/order/comfirm`
  - Bootstrap overrode the theme because of CSS load order
- **Seed data:** the product "Sold by" names were real adult-film performers. They are now neutral shop names.
- **Verified:** API 21/21, frontend 42/42, lint clean, build OK (app chunk 99 kB). Smoke check on the emulators covered catalog, filters, product page, cart, login redirect, shipping, confirm, the payments-off page and the admin dashboard.

## Not verified
- A real Stripe payment (no test keys) and a real deploy (no Firebase project yet).
- Logout once didn't take during the smoke run and couldn't be reproduced. Codex check 4.1 tries it 3 times.

## In progress
- **UI redesign with Blender assets and a demo catalog** (session "PhoneAlone: UI redesign with Blender assets", from 2026-12-24). Nothing in the repo has changed yet.
  - Waiting for Carl to open Blender 5.3 and start the MCP add-on's server (localhost:9876), then say "Blender is open" there.
  - It shows a sample render, a sample page and the proposal first. Build only after Carl's OK.
  - Draft direction: "Every phone gets its own room". Recommended, not decided: 12 made-up phones from 4 made-up brands.

## Next up
1. Finish the UI redesign and demo catalog above.
2. Deploy (README → Deploy), best after the redesign. The session "PhoneAlone: fix QA findings or deploy" is waiting for Carl's project ID: he creates the Firebase project on Blaze and sets a budget alert.
3. Codex: run queue line Q1 (`docs/qa/QUEUE.md`); then Claude fixes any open findings. There were none on 2026-12-24.
4. Stripe end-to-end checkout once Carl adds test keys.
5. After the build is done and Carl says so: job-hunt resume/LinkedIn entry, then the Portfolio site phase.

## For Carl
- Rotate the leaked MongoDB Atlas user and the PayPal sandbox secret. They're still in the public git history.
- The old seller names are also in git history (`functions/src/data/products.json` and the old `backend/`). Rewriting history is your call.
- `backend/config/config.env` (old local secrets, git-ignored) is still on disk.
- Old MongoDB data was not copied to Firebase; the store uses seed data. Check for anything worth keeping before deleting the old database.
- `7955c33` and later commits are on `revamp` only. Say if you want them pushed to `main`.
