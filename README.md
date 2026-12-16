# PhoneAlone

A full-stack smartphone store: catalog search and filters, product reviews, cart, Stripe card checkout, order history, and an admin dashboard for products, orders, users and reviews.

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

## Run it locally

Requirements: Node 24 (22.22+ works), Java 21+ (for the Firestore and Storage emulators).

```bash
npm run setup        # installs root, functions and frontend packages
npm run emulators    # terminal 1: Auth, Firestore, Storage, Functions emulators (UI at http://127.0.0.1:4000)
npm run seed         # terminal 2: 11 phones + demo accounts
npm run dev          # terminal 2: Vite on http://localhost:5173 (proxies /api to the function emulator)
```

Everything runs against the `demo-phone-alone` emulator project. No Firebase account or real keys needed.

Demo accounts (emulators only): `admin@phonealone.test` / `admin12345` and `shopper@phonealone.test` / `shopper12345`.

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
- the cart: quantities, totals, removal, the sign-in redirect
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

1. Create a Firebase project and upgrade it to Blaze. Set a budget alert in Google Cloud Billing.
2. Enable these:
   - Authentication: Email/Password
   - Firestore
   - Storage
3. Run `firebase use --add` and pick the project.
4. Run `firebase functions:secrets:set STRIPE_SECRET_KEY` and paste your Stripe test secret key.
5. Copy `frontend/.env.example` to `frontend/.env.production.local` and fill it in with the web app config and your Stripe publishable key.
6. Run `npm run deploy`. It builds the frontend and deploys Hosting, Functions and the Firestore and Storage rules.
7. Seed the catalog with:
   ```bash
   SEED_ALLOW_PROD=1 SEED_ADMIN_PASSWORD=... SEED_USER_PASSWORD=... GCLOUD_PROJECT=<id> npm --prefix functions run seed
   ```
   This needs `gcloud auth application-default login`.

## Project layout

```
frontend/            React app (Vite)
  src/lib/           Firebase client, axios auth interceptor, error messages, formatting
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
