# PhoneAlone

A full-stack smartphone store: catalog search, filters, sort and quick presets, product reviews with rating bars, a 360° viewer, compare up to three phones, a wishlist, a "Find my phone" quiz, cart, Stripe card checkout, order history with timelines, and an admin dashboard (KPIs, monthly revenue, low stock) for products, orders, users and reviews.

Version 2 (2026) is a rebuild of my 2022 MERN project on **React 19 + Firebase**: Firestore instead of MongoDB, Firebase Auth instead of hand-rolled JWT cookies, and an Express API that runs as a Cloud Function.

## Stack

| Layer | Tech |
|---|---|
| Frontend | React 19, React Router 8, Redux Toolkit, React Bootstrap, Vite 8 |
| API | Express 5 on Cloud Functions for Firebase (2nd gen, Node 24) |
| Data | Cloud Firestore |
| Auth | Firebase Authentication (email/password) |
| Files | Cloud Storage for Firebase (product images, avatars) |
| Payments | Stripe PaymentIntents (test mode) |
| Hosting | Firebase Hosting, `/api/**` rewritten to the `api` function |
| Quality | Vitest + Supertest against the Firebase Emulator Suite, Vitest + React Testing Library + axe-core, ESLint, GitHub Actions |

## Architecture

```
Browser (React SPA)
  ├─ Firebase Auth SDK ──── sign in / sign out / password reset
  └─ /api/v1/*  (Bearer ID token)
        │
Firebase Hosting ── rewrite ──> Cloud Function `api` (Express 5)
                                   ├─ verifies the ID token, loads role from Firestore
                                   ├─ Firestore: products, users, orders
                                   ├─ Storage: uploaded images
                                   └─ Stripe: PaymentIntents
```

Design decisions worth calling out:

- **Server-side pricing.** The client sends only product ids and quantities. The API prices the cart from Firestore, creates the Stripe PaymentIntent for that amount, and when the order is placed re-prices it inside a transaction and checks it matches what was paid.
- **One payment, one order.** The order document id is the PaymentIntent id, so retrying or replaying a payment can't create a duplicate order.
- **Stock is reserved at purchase** (in the same transaction), not when the order ships.
- **Locked-down rules.** Firestore rules deny all client access; every read and write goes through the API, which validates input and enforces the `admin` role. Storage allows public reads of images only.
- **Cost guardrails.** The function is capped at 3 instances and 256 MiB. The catalog is small, so search and range filters run in memory rather than needing composite indexes.

## For engineers: a 10-minute code tour

Start with these files, in this order:

1. `functions/src/routes/orders.js`: checkout. `priceCart` prices the cart from Firestore, `processPayment` opens the PaymentIntent, and `createOrder` re-prices, checks the paid amount and takes the stock in one transaction.
2. `functions/src/middleware/auth.js`: ID-token check, roles, `customerOnly` (admins browse view-only) and the read-only demo admin.
3. `functions/src/lib/pricing.js` and `frontend/src/lib/orderPrices.js`: the same price rules on both sides. The server's numbers are the ones that count.
4. `frontend/src/features/quiz/score.js`: "Find my phone" ranking, a pure function with its own tests.
5. `frontend/src/components/admin/productTable.js` + `ProductList.jsx` + `AdminTable.jsx`: how an admin screen is built. The rules (search, filter, sort) live in plain functions, the screen stays thin, and one shared table serves Products, Orders and Users.

How the code is kept tidy:

- **Rules apart from screens.** Pricing, filtering, sorting, quiz scoring and order status steps are plain functions with unit tests. Components call them.
- **One folder per feature** under `frontend/src/features/` (compare, wishlist, quiz, spin, demo). Features never import from each other.
- **Small units.** No source file over 300 lines and no function over 100 (ESLint's `max-lines`, `max-lines-per-function` and `complexity` rules: enforced for the API in `functions/eslint.config.mjs`, checked for the frontend during the 2026 clean-up). Styles are split by area in `frontend/src/styles/`.
- **Every screen has a test** of its main action, plus a refused save where it saves. Each one also gets an axe accessibility scan.
- **Failures are never silent.** API errors reach the shopper as a toast in plain words (`lib/api.js` `errorMessage`), and forms keep what was typed.
- **Hand-tested too.** `docs/qa/` holds a manual checklist and reports from a second tester (Codex) for each change.

## Run it locally

Requirements: Node 24 (22.22+ works), Java 21+ (for the Firestore and Storage emulators). `firebase-tools` stays on 15.x for now: 16 needs Java 25 for the emulators.

```bash
npm run setup        # installs root, functions and frontend packages
npm run emulators    # terminal 1: Auth, Firestore, Storage, Functions emulators (UI at http://127.0.0.1:4000)
npm run seed         # terminal 2: catalog, sample reviews and orders, demo accounts
npm run dev          # terminal 2: Vite on http://localhost:5173 (proxies /api to the function emulator)
```

Everything runs against the `demo-phone-alone` emulator project. No Firebase account or real keys needed.

Demo accounts (emulators only): `admin@phonealone.test` / `admin12345`, `shopper@phonealone.test` / `shopper12345` and the portfolio demo `demo@phonealone.test` / `demo12345` (uid `demo-local`, which the Functions emulator uses when `DEMO_UID` is unset). The seed can run any number of times.

Checkout needs Stripe **test** keys. Without them, the payment page says payments are not configured.
- `functions/.secret.local`: `STRIPE_SECRET_KEY=sk_test_...`
- `frontend/.env.development.local`: `VITE_STRIPE_PUBLISHABLE_KEY=pk_test_...`

Then pay with card `4242 4242 4242 4242`.

If the functions emulator reports "Timeout after 10000" on first start, save any file in `functions/` to reload it. Cold `node_modules` loads on Windows can be slow.

## Tests

```bash
npm run test:frontend   # Vitest + React Testing Library + axe-core, no emulators needed
npm test                # starts the emulators, runs the API suite, shuts them down
npm run lint
```

The frontend suite covers:
- the catalog: cards, API-driven brand filter, rating filter, search, empty state
- the cart and checkout: quantities, totals, removal, the sign-in redirect, Confirm order and the price preview
- registration, profile and admin user forms, including refused saves
- login with Firebase Auth mocked, the error messages and the route guards
- the shipping form, the header and search, and the axios auth interceptor
- an automated accessibility scan (axe-core) of every page it renders

The API suite covers:
- catalog filtering
- registration and role checks
- review upserts and rating maths
- image upload to Storage
- the checkout flow with a fake Stripe client: server pricing, the unpaid-intent rejection, the amount-mismatch rejection, duplicate-payment protection, the stock check and order privacy

CI runs lint, both test suites and the production build on every push and PR to `main`.

## Deploy (Firebase Blaze plan)

Live: https://phonealone.web.app (project `phonealone`, alias `prod` in `.firebaserc`). Firebase Hosting serves both the app and `/api/**`; the old Vercel deployment is retired.

1. Create a Firebase project and upgrade it to Blaze. Set a budget alert in Google Cloud Billing.
2. Enable these:
   - Authentication: Email/Password
   - Firestore (`asia-southeast1`, next to the API)
   - Storage (`us-central1`: only US buckets get the free tier, and only admin uploads use it)
3. Run `firebase use --add <project-id> --alias prod`.
4. Run `firebase functions:secrets:set STRIPE_SECRET_KEY --project prod` and paste your Stripe test secret key (a restricted `rk_test_` key with only Payment Intents: Write is enough; live uses one).
5. Copy `frontend/.env.example` to `frontend/.env.production.local` and fill it in with the web app config (`firebase apps:sdkconfig web --project prod`) and your Stripe publishable key.
6. Create the kill switch's service account (see "Cost guards" below), then run `firebase deploy --project prod`. It builds the frontend and deploys Hosting, both functions and the Firestore and Storage rules.
7. Seed the catalog (needs `gcloud auth application-default login`; if Auth calls fail with `SERVICE_DISABLED` / "requires a quota project", also set `GOOGLE_CLOUD_QUOTA_PROJECT=<id>` for the command):
   ```bash
   SEED_ALLOW_PROD=1 SEED_PRODUCTS_ONLY=1 GCLOUD_PROJECT=<id> npm --prefix functions run seed
   ```
   Then sign up on the live site and make that account the admin:
   ```bash
   GCLOUD_PROJECT=<id> node functions/scripts/make-admin.js <your-email>
   ```
   Products are written under their catalog id (`products.json` `id`), so re-running updates the catalog in place: order links and carts keep working, real reviews are kept, and products added in the admin are never touched.
   Leave out `SEED_PRODUCTS_ONLY` and set `SEED_ADMIN_EMAIL` / `SEED_USER_EMAIL` to also refresh those two profiles (sample avatar, the shopper's default address) and add 20 sample orders from made-up customers for the admin dashboard. A missing account is only created when `SEED_ADMIN_PASSWORD` / `SEED_USER_PASSWORD` is set.

### Cost guards

A public API on a pay-as-you-go plan needs a ceiling. Three layers, cheapest first:

- **CDN caching** (`functions/src/lib/guard.js`): `GET /products` and `/product/:id` send `s-maxage=60`, `/brands` `s-maxage=3600`. Firebase Hosting serves repeats from its CDN, so a flood of catalog requests never runs the function or reads Firestore.
- **Per-IP rate limits** (`express-rate-limit`, keyed on the `fastly-client-ip` header Hosting forwards): 300 requests per 5 minutes on the API, 20 per 15 minutes on sign-up, checkout and reviews. The API also runs on at most 3 instances.
- **Billing kill switch** (`functions/src/killSwitch.js`, function `billingKillSwitch`): the budget publishes to the `billing-alerts` Pub/Sub topic; at $10 in a month the function unlinks billing, so every paid service stops instead of the bill growing. It runs as its own service account with only Project Billing Manager on the project:
  ```bash
  gcloud iam service-accounts create billing-kill-switch --project <id>
  gcloud projects add-iam-policy-binding <id> --member serviceAccount:billing-kill-switch@<id>.iam.gserviceaccount.com --role roles/billing.projectManager --condition None
  gcloud projects add-iam-policy-binding <id> --member serviceAccount:billing-kill-switch@<id>.iam.gserviceaccount.com --role roles/run.invoker --condition None
  ```
  After the first deploy, connect the budget to the topic: Billing → Budgets & alerts → edit the budget → "Connect a Pub/Sub topic". To restore service after it trips: Billing → Account management → link the project again.

### Portfolio demo account

The portfolio lists a shared customer login (`demo@phonealone.test`), so its password is public. Guards (`functions/src/lib/demo.js`):

- **Locked profile:** the API refuses `PUT /me/update`, admin edits and deletes of that account with 403, and never gives it admin rights, whatever its profile says. The UI hides Edit Profile, Change Password and the reset email for it, with the note "Demo account: profile changes are off".
- **Private reviews:** its reviews are stored but left out of public product pages, ratings and review counts. Admins still see them.
- **Hourly reset** (`functions/src/demoReset.js`, function `demoReset`): password changes and account deletion happen in the browser through Firebase Auth, out of the API's reach. So every hour the job restores the password (only when it may have changed, plus once a day at 03:00 Manila), email and name, and recreates the account if it was deleted. It also deletes the reviews visitors wrote as the demo, and its orders older than 24 hours with their stock given back. Then it puts back the sample set from `functions/src/lib/sampleData.js`: avatar, default address, three reviews and five orders (`sample-demo-1..5`, dates relative to now, statuses Processing to Delivered). Sample orders never touch stock. It is safe to run twice and logs counts only.

Set it up (owner):
```bash
DEMO_PASSWORD='<new password used nowhere else>' GCLOUD_PROJECT=<id> node functions/scripts/make-demo.js   # prints DEMO_UID=...
# put that line in functions/.env.<id> (git-ignored; see functions/.env.example)
firebase functions:secrets:set DEMO_PASSWORD --project prod   # the same password
firebase deploy --project prod
```
Remove the portfolio's demo-login entry before Stripe ever leaves test mode.

### Read-only demo admin (optional)

A second public login, `demo-admin@phonealone.test`, opens every admin page but cannot change anything: `authenticate` (`functions/src/middleware/auth.js`) answers 403 to every non-GET request from it, and `functions/src/lib/redact.js` masks real customers' emails, addresses and phone numbers in what it reads (sample orders and the demo accounts show in full). The hourly `demoReset` creates or restores it with the same `DEMO_PASSWORD`.

To turn it on, set `DEMO_ADMIN_UID` (any new id, for example `demo-admin`) in `functions/.env.<project-id>` and deploy. Leave it empty to keep the demo admin off. In the emulators it is always on (uid `demo-admin-local`, password `demo12345`).

### One-click demo buttons (optional)

The login page shows "Shopper demo" and "Admin demo" buttons when the web build has `VITE_DEMO_PASSWORD` (the public demo password) set; `frontend/.env.development` sets it for the emulators. Add it to `frontend/.env.production.local` only if you want the buttons live, and remove it with the demo-login entry before real payments. Signed in as a demo account, the header shows a "Demo · resets hourly" chip with a short checklist of things to try. First-time visitors get a four-tip welcome tour on the catalog page.

## Project layout

```
frontend/            React app (Vite)
  src/features/      one folder per feature: compare, wishlist, quiz, spin (360°), demo
  src/components/    pages and shared UI (catalog, product, cart, order, user, admin, layouts)
  src/lib/           Firebase client, axios auth interceptor, specs, catalog summary, price preview, formatting
  src/styles/        theme split by area (imported in order by src/App.css)
  src/test/          Vitest + Testing Library + axe suites
functions/           Cloud Function `api`
  src/routes/        products, users, orders + payments
  src/lib/           pricing, catalog query, validation, storage helpers
  test/              Vitest + Supertest suites (run on the emulators)
  scripts/seed.js    demo data
firebase.json        Hosting rewrites, emulator ports
firestore.rules      deny-all (API-only access)
storage.rules        public read for images
```
