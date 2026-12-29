# PhoneAlone: project map

Portfolio rebuild (2026) of a 2022 MERN store on React 19 + Firebase. Architecture, decisions and deploy steps: `README.md`. Handoff note: `STATUS.md`.

## Layout
- `frontend/` React 19 + Vite 8 SPA. Redux Toolkit (`src/store.jsx`, `makeStore()` for tests) around legacy reducers/actions.
  - `src/App.css` theme entry: only `@import`s of `src/styles/*.css` by area (base tokens + Bootstrap overrides, header, catalog, product, cart, forms, page-parts, rooms, rooms-pages); keep the import order. `bootstrap.css` must load before it (`src/index.jsx`).
  - `src/components/layouts/` shared UI: `Rating`, `QuantityStepper`, `Header` + `AccountMenu`, `Search`, `Footer`, `Loader`, `ConfirmDialog` (`useConfirm`, never `window.confirm`).
  - Roles: `lib/roles.js` (`isAdmin`); admins browse view-only, shopper routes sit in `route/CustomerRoute.jsx`, API shopper routes use `customerOnly` (`functions/src/middleware/auth.js`).
  - `src/features/` one folder per feature, no imports between features: `compare/` (localStorage), `wishlist/` (RTK slice, `/me/wishlist`), `quiz/` (`score.js` pure ranking, `/find`), `spin/` (360 viewer), `demo/` (one-click login behind `VITE_DEMO_PASSWORD`, header chip + checklist, welcome tour).
  - `src/components/catalog/` Home's filters, toolbar (sort + presets), pages, skeletons; `product/` page parts (`ProductSpecs`, `RelatedPhones`, `badges.js`); `admin/SpecFields.jsx` shared by both product forms, `admin/dashboardStats.js`, `admin/productTable.js` (All Products search/filter/sort rules), `admin/reviewFeed.js` (reviews feed rules; API `GET /admin/reviews`). Orders/Users/All Products use `admin/AdminTable.jsx` + `adminTable.css` (phone cards; `stacked={false}` keeps columns and scrolls, used by All Products); rules `orderTable.js`, `orderStatus.js` (stepper), `userTable.js`; `admin/ProductForm.jsx` is the shared New/Update form (`productFormValues.js`).
  - `src/lib/` `specs.js` (grouped spec list + `winners`), `useCatalog.js` (`GET /products/summary`), `api.js` (axios auth interceptor, `errorMessage`), `firebase.js`, `format.js`, `orderPrices.js` (checkout price preview, mirrors `functions/src/lib/pricing.js`), `useBrands.js`, `room.js` (room colours + AA text colour per product), `tried.js` (features mark themselves tried for the demo checklist).
  - `public/images/avatars/` (`design/blender/avatars.py`), `public/images/spin/<id>.webp` 360 strips (`design/blender/spin.py`, ~7 min).
  - `public/images/admin/<key>.webp` admin menu clay icons, 9-frame strips (`design/blender/admin_icons.py`, `admin/ClayIcon.jsx`).
  - `public/images/rooms/` catalog renders (`<slug>-back/-front.webp`, `empty.webp`).
- `design/blender/` `rooms.py` + `render.py`: studio backdrop colours come from `products.json` `room`; per-phone shapes in `SHAPES`; `PA_OUT`/`PA_SAMPLES` for previews. Builds every phone scene in a new .blend and renders the catalog art (`blender -b --factory-startup --python design/blender/render.py`, about 4 min on the GPU; `-- <slug>` for one phone). The .blend is git-ignored.
  - `src/test/` Vitest + Testing Library + axe-core (`utils.jsx` has `renderWithProviders`, `axeViolations`).
- `functions/` Express 5 API as Cloud Function `api`, plus `billingKillSwitch` and hourly `demoReset` (`src/demoReset.js`; demo-account lock in `src/lib/demo.js`). Routes in `src/routes/`, brand list in `src/lib/validate.js` (`BRANDS`), catalog in `src/data/products.json` (ids are slugs; the seed upserts by id), sample reviews/orders/demo set in `src/lib/sampleData.js` (seed + hourly `demoReset`), tests in `test/`. Emulator seed creates `demo@phonealone.test` and read-only admin `demo-admin@phonealone.test`, both `demo12345` (uids `demo-local`, `demo-admin-local`). Demo-admin lock: `middleware/auth.js` + `lib/redact.js`.

## Commands (repo root)
- `npm run setup` · `npm run emulators` · `npm run seed` · `npm run dev` (http://localhost:5173) · `npm run qa:order` (emulators only: one QA-TEST Processing order for shopper@)
- `npm run test:frontend` (Vitest, no emulators) · `npm test` (API suite, starts its own emulators: stop any running emulators first) · `npm run lint` (frontend + functions, size limits enforced in `functions/eslint.config.mjs`) · `npm run build`
- Port 5173 may belong to Carl's other project (Venzync): don't stop it.
- Hosting is Firebase only (no Vercel). Keep `firebase-tools` on 15.x until CI and local Java are on 25 (v16 needs it).

## Conventions
- Ratings are 0–5 everywhere. Prices display via `formatPrice`.
- Design: "Every phone gets its own room". Seeded products carry `room: {wall, floor}`; admin-added ones get the default room. Real brand names; renders are stylised illustrations (footer says so).
- The API owns the brand list: `GET /api/v1/brands` (admin forms) and `brands` in `GET /api/v1/products` (brands in stock, for the catalog filter).
- Icon-only buttons need an `aria-label`; new pages get an axe check in `src/test/`.

## QA handoff (Claude builds, Codex tests)
- Session start: read `docs/qa/findings/` for `status: open` / `reopened` and fix them; in a finding change only `status:`, `fix:` and add a history line.
- After building: add/change checks in `docs/qa/CHECKLIST.md` and a `todo` line with the commit in `docs/qa/QUEUE.md`.
- Run only `quick` checks yourself. Never commit Codex's uncommitted `docs/qa/` files.
