# PhoneAlone: project map

Portfolio rebuild (2026) of a 2022 MERN store on React 19 + Firebase. Architecture, decisions and deploy steps: `README.md`. Handoff note: `STATUS.md`.

## Layout
- `frontend/` React 19 + Vite 8 SPA. Redux Toolkit (`src/store.jsx`, `makeStore()` for tests) around legacy reducers/actions.
  - `src/App.css` theme: design tokens + Bootstrap 5.3 overrides. `bootstrap.css` must load before it (`src/index.jsx`).
  - `src/components/layouts/` shared UI: `Rating`, `QuantityStepper`, `Header`, `Search`, `Footer`, `Loader`.
  - `src/lib/` `api.js` (axios auth interceptor, `errorMessage`), `firebase.js`, `format.js`, `useBrands.js`.
  - `src/test/` Vitest + Testing Library + axe-core (`utils.jsx` has `renderWithProviders`, `axeViolations`).
- `functions/` Express 5 API as Cloud Function `api`. Routes in `src/routes/`, brand list in `src/lib/validate.js` (`BRANDS`), seed data in `src/data/products.json`, tests in `test/`.

## Commands (repo root)
- `npm run setup` · `npm run emulators` · `npm run seed` · `npm run dev` (http://localhost:5173)
- `npm run test:frontend` (Vitest, no emulators) · `npm test` (API suite, starts its own emulators: stop any running emulators first) · `npm run lint` · `npm run build`
- Port 5173 may belong to Carl's other project (Venzync): don't stop it.

## Conventions
- Ratings are 0–5 everywhere. Prices display via `formatPrice`.
- The API owns the brand list: `GET /api/v1/brands` (admin forms) and `brands` in `GET /api/v1/products` (brands in stock, for the catalog filter).
- Icon-only buttons need an `aria-label`; new pages get an axe check in `src/test/`.

## QA handoff (Claude builds, Codex tests)
- Session start: read `docs/qa/findings/` for `status: open` / `reopened` and fix them; in a finding change only `status:`, `fix:` and add a history line.
- After building: add/change checks in `docs/qa/CHECKLIST.md` and a `todo` line with the commit in `docs/qa/QUEUE.md`.
- Run only `quick` checks yourself. Never commit Codex's uncommitted `docs/qa/` files.
