# STATUS: Phone_Alone revamp (2026-12-11)

Branch `revamp` (from `main`). **Nothing is committed yet.** All changes are in the working tree, waiting for Carl's go-ahead to commit.

## Decisions
- Firebase on the **Blaze** plan, all-Firebase (Carl's choice).
- Hosting serves `frontend/dist`. `/api/**` is rewritten to the Cloud Function `api` (Express 5, asia-southeast1, maxInstances 3).
- Firestore holds `products`, `users` (profile + role) and `orders` (doc id = Stripe PaymentIntent id). Rules deny all client access; the API uses the Admin SDK.
- Firebase Auth runs client-side. The API verifies ID tokens. Registration goes through the API.
- Images go to Firebase Storage, uploaded by the API.
- Stripe: the server prices the cart and verifies the payment. Stock is reserved at purchase.

## Done
- Security cleanup: `note.txt` removed; old `backend/`, `api/`, `vercel.json`, `Procfile` and `frontend/dist` removed from git.
- `functions/`: API (Node 24 runtime, helmet 9), seed script, 20 API tests (all pass with `npm test`).
- `frontend/`:
  - Firebase Auth (login, register, logout, change password, forgot password)
  - axios token interceptor
  - Redux Toolkit store
  - React 19, React Router 8 (react-router-dom removed), Vite 8, ESLint 10, Stripe React 8, rc-slider 11
  - lazy routes; app chunk went from 685 kB to 98 kB
  - ESLint
- Bugs fixed along the way:
  - the cart never cleared after an order
  - the order was created before the payment finished
  - `/search/:keyword` links didn't work
  - React DOM warnings
  - the footer year was hardcoded
- Browser-verified on the emulators: catalog, search, product page, login, register, profile, admin dashboard, shipping, and the "payments not configured" page.
- CI (`.github/workflows/ci.yml`) runs lint, the emulator tests and the build. The README is rewritten.
- Dependencies are current: npm outdated is empty and npm audit reports 0 vulnerabilities in the root, functions and frontend packages (checked 2026-12-11).

## Not verified
- A real Stripe card payment. There are no test keys yet; the flow is covered by API tests with a fake Stripe client.
- A real Firebase deploy (no project yet).

## Next up
1. Carl: say whether to commit the `revamp` branch, and whether to push or open a PR.
2. Job-hunt: the master-profile entry is done. Adding it to `base-resume.json` and `linkedin.md` waits until the build is finished (Carl, 2026-12-11).
3. Portfolio site review and plan.

## For Carl
- Rotate the leaked MongoDB Atlas user and the PayPal sandbox secret. They're still in the public git history.
- To deploy, follow README → Deploy: create the project on Blaze, set a budget alert, set the Stripe secret, then `npm run deploy`.
- `backend/config/config.env` (your old local secrets, git-ignored) is still on disk.
