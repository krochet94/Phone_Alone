# PhoneAlone QA checklist

The one list of manual checks. Check IDs are stable: never renumber. Add new checks at the end of a section (`3.7`) or with a letter (`3.4a`).

## How to read a check

```
### 3.4 <name> · agent
Where: <page / account / test data> · Needs: <precondition>
1. step
Expect: exact result
```

- **Tags**
  - `agent`: Codex runs it (see `AGENTS.md`).
  - `quick`: Claude checks it right after building (under ~5 min). Codex may also run it in a full regression.
  - `human`: the owner only: real devices/printers, real accounts or money, anything that needs a password typed, cloud dashboards, judgement calls.
- **Needs:** a precondition. **Blocked:** can't run now; the reason is given.
- All typed test data starts with `QA-TEST`.
- Default setup for every check: emulators running, `npm run seed` done, `npm run dev` at http://localhost:5173, browser window at least 1280 px wide unless the check says otherwise.
- Seed accounts (emulators only; the passwords are fixed local defaults in `functions/scripts/seed.js` and do not exist on the live site):
  - store admin `admin@phonealone.test` / `admin12345`: the writable "real admin" in the checks below;
  - shopper `shopper@phonealone.test` / `shopper12345`;
  - demo shopper `demo@phonealone.test` and read-only demo admin `demo-admin@phonealone.test`, both `demo12345` (also the "Shopper demo" / "Admin demo" buttons on the login page).
  - `admin1@` / `customer1@phonealone.test` exist only on the live site (section 7); never on the emulators.
- Writable admin checks (real-admin branches of 5.4, 9.12, 9.15, 9.21–9.23): sign in as `admin@phonealone.test`, make the record you change or delete yourself (`QA-TEST …`, e.g. the 5.4 product), then repeat the attempt as the demo admin to see the 403 toast. Delete only those `QA-TEST` records. Orders need Stripe, so for 9.23 step 2 create your own order with `npm run qa:order` (repo root, emulators + seed running; prints the `qa-test-…` order link, a Processing order for `shopper@phonealone.test` with address `QA-TEST 1 Main St`, stock unchanged).

---

## 1. Catalog and filters

### 1.1 Home shows the catalog · quick
Where: `/` signed out
1. Open `/`.
Expect: header (logo, search box, "Cart" with a count, "Log in"), the rooms hero "Every phone gets its own room." with the Filters panel beside it (to its right on desktop), an "All phones" heading with "24 found", and 8 product cards (brand, name, stars, review count, price like `$1,299.00`). Pagination with pages 2 and 3 below the cards.

### 1.2 Brand filter comes from the API · agent
Where: `/`
1. Open the Brand dropdown.
2. Pick "Apple".
Expect: step 1 lists "All brands" then only the 16 brands that have phones (Samsung, Apple, Google, Xiaomi, OnePlus, Oppo, Vivo, Honor, Motorola, Nothing, Sony, Realme, Poco, Nokia, Infinix, Tecno; no Huawei, LG, Asus…). After step 2: "2 found", both cards are Apple. A "Clear all" link appears next to "Filters".

### 1.3 Rating filter uses 0–5 stars · agent
Where: `/`
1. Set Minimum rating to "4+ stars".
Expect: "19 found": only phones rated 4 or more show (seed: everything except Samsung Galaxy A16 5G at 3.5 and the 4 phones without reviews: Sony Xperia 1 VII, Motorola Moto G Power 5G, Xiaomi Redmi Note 14 Pro+, Nokia G42 5G).

### 1.4 Clear filters · agent
Where: `/`
1. Set Brand "Apple", Minimum memory (RAM) "16 GB+" (the highest option; no Apple phone has 16 GB).
2. Click "Clear filters" in the empty-results box.
Expect: after step 1 the list says "No phones match these filters." with a "Clear filters" button. After step 2 all filters are back to Any/All and "24 found" shows.

### 1.5 Search · agent
Where: header search box
1. Type `galaxy`, press Enter.
2. Clear the box, press Enter.
Expect: step 1 goes to `/search/galaxy`, heading `Results for "galaxy"`, only Galaxy phones. Step 2 returns to `/`.

### 1.6 Dead session does not break the catalog · agent
Where: `/` · Needs: sign in as the demo shopper, then stop and restart the emulators and re-run `npm run seed` (the browser keeps the old session).
1. Reload `/`.
2. Pick Brand "Apple".
Expect: the catalog loads and the Apple filter shows 2 phones. The header shows "Log in" (the dead session was dropped). Before the fix every API call silently failed and the list showed "0 found".

## 2. Product page and reviews

### 2.1 Product details · agent
Where: `/product/google-pixel-9a` (or click "Google Pixel 9a" on `/`)
Expect: the brand caption "GOOGLE" (small caps) above the title, 4.5 stars with "(2 reviews)", image carousel, price `$499.00`, specs with units (Memory "8 GB", Storage "128 GB", Display `6.3"`), "In Stock", "Sold by: …" shows a shop name, and a "Customer reviews" section with the 2 sample reviews and their stars.

### 2.2 Quantity stepper · agent
Where: product page of a phone with stock ≥ 2
1. Check the "−" button.
2. Press "+" until it stops.
Expect: "−" is disabled at 1. "+" becomes disabled when the count equals the stock. Both work with Tab + Enter/Space.

### 2.3 Write a review with the keyboard · agent
Where: product page · Needs: signed in as the demo shopper
1. Click "Submit Your Review".
2. Using only the keyboard, tab to the stars, use the arrow keys to choose 4 stars, tab to "Your review", type `QA-TEST review`, tab to "Submit", press Enter.
Expect: "Submit" stays disabled until a star is chosen. A focus ring is visible on the stars. After submit: toast "Review posted successfully" and the review appears under "Customer reviews" with 4 stars.

## 3. Cart and checkout

### 3.1 Add to cart and edit quantities · agent
Where: product page → `/cart`
1. On a product page set quantity 2, click "Add to Cart".
2. Open the cart.
3. Press "+" once, then "−" once.
Expect: header shows "Cart" with count 1. The cart row shows the product, its price, quantity 2 and the order summary "Units 2" with the right total (for example `$998.00` for the Google Pixel 9a). "+" makes it 3 and updates the total, "−" back to 2. A reload keeps the cart.

### 3.2 Remove from cart · agent
Where: `/cart` with one item
1. Click the trash button, accept the confirm dialog.
Expect: "Your cart is empty" and a "Shop phones" button that goes to `/`. Header count 0.

### 3.3 Checkout sign-in redirect and steps · agent
Where: `/cart` with an item, signed out · Needs: demo shopper sign-in (see AGENTS.md rule 3)
1. Click "Check out", sign in.
Expect: you land on `/shipping` (not `/`). The step bar shows 1 Shipping (current: filled dark brand-purple badge, `aria-current="step"`), 2 Confirm order, 3 Payment (grey badges).

### 3.4 Shipping requires a country · agent
Where: `/shipping`
1. Fill Address `QA-TEST 1 Main St`, City `Manila`, Phone No `09170000000`, Postal Code `1000`, leave Country on "Select a country", click "CONTINUE".
2. Choose "Philippines", click "CONTINUE".
Expect: step 1 is blocked by the browser's required-field message on Country. Step 2 goes to `/order/confirm` and the address line ends in ", Philippines" (it used to end in "undefined").

### 3.5 Step bar links · agent
Where: `/order/confirm`
1. Click "Shipping" in the step bar.
Expect: goes to `/shipping` with the saved values filled in. On `/payment` (also the "Payment is switched off here" page), the step bar shows, and "Confirm order" in it goes to `/order/confirm` (it used to point at a misspelled URL; F-005).

### 3.6 Payments not configured · quick
Where: `/order/confirm` → "Proceed to Payment"
Expect: "Payment is switched off here" page in plain words (no `VITE_`/`STRIPE_` names), "Your cart is saved", a "Back to cart" button that opens `/cart`. No card form. (A real Stripe test payment is a `human` check: 3.7.)

### 3.7 Real Stripe test payment · human
Where: live site, `/payment` · Needs: demo shopper sign-in (Stripe test keys are on prod since 2026-12-29; the emulators have none, so 3.6 still applies there)
1. Add a phone, check out, pay with card `4242 4242 4242 4242`, any future date, any CVC.
Expect: order success page, the order in `/orders/me` as Processing, stock down by the quantity, the payment in the Stripe test dashboard. The demo reset deletes the order after 24 hours and gives the stock back.

### 3.8 Live payments flag · quick
Where: `curl -s https://phonealone.web.app/api/health`
Expect: `"payments":true`.

### 3.9 Order success picture is local · quick
Where: `/success` (signed in as the demo shopper), desktop and 375 × 812
Expect: a phone room render (`/images/rooms/nothing-phone-3a-front.webp`) above "Your Order has been placed successfully."; no request to another site (DevTools Network shows no freepngimg.com), no broken image, no sideways scroll at 375.

## 4. Accounts

### 4.1 Log in, log out · agent
Where: `/login` · Needs: demo shopper sign-in
1. Sign in.
2. Open the account menu (your name, top right), click "Log out".
3. Reload the page.
Expect: after step 1 the header shows the avatar and name. After step 2 a "Logged out" toast and the header shows "Log in". After step 3 you are still signed out. (Claude saw one logout click that did not sign out during the 2026-12-16 smoke run, then could not reproduce it: try it 3 times.)

### 4.2 Wrong password message · agent
Where: `/login`
1. Enter `qa-test-1@phonealone.test` and any wrong password, submit.
Expect: toast "Invalid email or password"; you stay on the form.

### 4.3 Protected and admin pages · agent
1. Signed out, open `/me`.
2. Signed in as the demo shopper, open `/dashboard`.
Expect: step 1 goes to `/login`. Step 2 goes to `/` (not the dashboard).

## 5. Admin

### 5.1 Dashboard · agent
Where: `/dashboard` · Needs: "Admin demo" sign-in
Expect: the dark admin menu on the left (Dashboard, Products, Orders, Users, Reviews; no Products submenu; details in 9.19) and four cards: Revenue, Orders, Average order, Users, with dollar amounts as `$1,234.56`; below them the 6-month revenue chart, "Orders by status" and "Low stock" (details in 9.12). Text is readable on every card. No site footer on admin pages.

### 5.2 Admin menu with the keyboard · agent
Where: `/dashboard`
1. Tab to "Products" in the admin menu, press Enter; Tab on to "Orders", press Enter.
Expect: each Enter opens that page (`/admin/products`, `/admin/orders`) and the yellow highlight moves to it; focus rings are visible. (The old Products submenu is gone since 02e3853.)

### 5.3 Brand list in the product forms · agent
Where: `/admin/product` (Create) and edit page of any product
Expect: the Brand dropdown lists all 22 brands the API accepts, ending in "Others". On the edit page the product's current brand is selected.

### 5.4 Create a product · agent
Where: `/admin/product` · Needs: store admin `admin@phonealone.test` (writable)
1. Fill name `QA-TEST Phone`, price 99, brand "Others", specs, stock 3, seller `QA-TEST`, choose one image file from `frontend/public/images/`, submit.
2. Delete `QA-TEST Phone` from `/admin/products` afterwards. This delete is permanent and is allowed: it is a `QA-TEST` record you created yourself on the emulators (AGENTS.md rule 6). Confirm it disappears from the list and from `/`.
Expect: the file picker only offers images. The product appears in the list and on `/`. The icon-only edit and delete buttons in the table read as "Edit QA-TEST Phone" and "Delete QA-TEST Phone" in an accessibility snapshot.

## 6. Look, layout and accessibility

### 6.1 Mobile layout · agent
Where: `/`, `/product/<id>`, `/cart` at 375 × 812
Expect: no sideways scrolling. Header: logo and cart/login on the first row, search on its own row. Filters stack above the products. Phone rooms are two per row, and the start of "All phones" shows on the first screen. Cart rows wrap without overlapping: on `/cart` the "−", count, "+" and the trash button sit on one row under the name, and each one is clickable (F-003).

### 6.2 Keyboard only · agent
Where: `/`
1. Press Tab once on page load.
2. Press Enter.
3. Keep tabbing through the header, filters and the first product cards.
Expect: step 1 shows a "Skip to content" link. Step 2 moves focus to the main content. Every focused element has a visible focus ring (purple, or yellow on a room card). Each product card is a single tab stop (its title link) and Enter opens the product.

### 6.3 Screen-reader names · agent
Where: any page (use the accessibility snapshot)
Expect: cart link reads "Cart, N items"; search box "Search phones"; search button "Search"; star ratings "Rated X out of 5"; quantity buttons "Increase/Decrease quantity …"; the checkout bar is a "Checkout progress" navigation with the current step marked.

### 6.4 Overall look · human
The owner's judgement: does the rooms design (ink "building" frame, one coloured room per phone, Blender renders) look like a portfolio-quality store on desktop and phone?

### 6.5 Rooms design · agent
Where: `/`, then a product page, then `/cart` with an empty cart
Expect: each phone card shows its own coloured room render and a floor-coloured label with brand, name, price and stars, all readable (dark text on the yellow and pink floors, white elsewhere). The product page shows the phone's room on the left with back and front views. The empty cart shows an empty room. The footer says the pictures are illustrations and the store isn't affiliated with any brand. Repeat at 375 × 812.

### 6.6 Admin-added phone · agent
Needs: admin login
1. Add a product in the admin with any image.
2. Open `/`.
Expect: the new phone's card uses the neutral dark room colours and its label is readable.

---

## 7. Live site (https://phonealone.web.app)

These run against production, not the emulators. Never type real data; don't place orders.

### 7.1 Live catalog and cart · quick
Where: https://phonealone.web.app
1. Open the home page, then a phone that is in stock (e.g. Infinix Hot 50 Pro+).
2. Add it to the cart and open `/cart`.
Expect: "24 found" with room images loaded; the product page shows both room views; the cart lists the phone with its price. No console errors.

### 7.2 CDN cache and rate limit headers · quick
1. `curl -sI https://phonealone.web.app/api/v1/brands` twice.
2. `curl -sI https://phonealone.web.app/api/v1/me` a few times.
Expect: step 1 has `Cache-Control: public, max-age=0, s-maxage=3600` and the second answer `X-Cache: HIT`. Step 2 answers 401 with a `RateLimit` header whose `r=` drops by one each time.

### 7.3 Admin on the live site · human
Needs: Carl's password for `admin1@phonealone.test` (`customer1@phonealone.test` is the shopper).
Expect: after logging in, the admin dashboard, product list, orders and users pages load; editing a product's stock saves.

### 7.4 Billing kill switch wiring · human
Where: Google Cloud console → Billing → Budgets & alerts
Expect: the PhoneAlone budget is connected to `projects/phonealone/topics/billing-alerts`, and the `billingKillSwitch` logs show a "Budget check" line at least once a day.

## 8. Portfolio demo account

Setup (emulators): `npm run emulators`, `npm run seed` and `npm run dev`. The seed creates the demo account `demo@phonealone.test` / `demo12345` (uid `demo-local`, which the Functions emulator uses when `DEMO_UID` is unset) and fills it like the hourly reset does. No `functions/.env.local` needed (remove an old `DEMO_UID=qa-demo` line if present).

### 8.1 Demo profile lock · agent
1. Log in as `demo@phonealone.test` / `demo12345` and open `/me`.
2. Open `/me/update` and `/password/update` directly in the address bar.
3. Log out, open `/password/forgot`, enter the demo email and send.
Expect: step 1 shows "Demo account: profile changes are off" and no Edit Profile or Change Password buttons; step 2 shows the same note and a "Back to profile" link instead of the forms; step 3 shows the note as an error toast and no "Email sent" message. `shopper@phonealone.test` still sees both buttons.

### 8.2 Demo reviews stay private · agent
1. As the demo account, post a review with 1 star on any phone.
2. Log out and reload that phone (wait 60 s for the cache if needed).
3. Log in as `admin@phonealone.test` and open Admin → Reviews for that phone.
Expect: step 1 shows "Demo account: your review is saved privately and cleared within the hour."; step 2 does not show the review and the star rating and review count are unchanged; step 3 lists it.

### 8.4 Demo sample data · agent
1. Log in as the demo account and open `/orders/me`, then a Delivered order.
2. Start a checkout (`/cart` → Checkout) and look at the Shipping form.
3. As the demo, review any phone that has no demo review yet. From `functions/`, run the reset by hand: `FIRESTORE_EMULATOR_HOST=127.0.0.1:8080 FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099 GCLOUD_PROJECT=demo-phone-alone DEMO_UID=demo-local node -e "require('./src/demoReset').runDemoReset({auth:require('./src/firebase').auth,db:require('./src/firebase').db,password:'demo12345'}).then(r=>{console.log(r);process.exit(0)})"`
Expect: step 1 lists 5 orders (Processing, Shipped, 3 Delivered) with totals in `$` format; step 2 is prefilled with 27 Mabini Street, Makati, Philippines; step 3 prints `reviewsDeleted: 1, sampleOrders: 5`, the new review is gone, stock of every phone is unchanged.

### 8.5 Seed re-run keeps ids · agent
1. Note a product URL (`/product/<id>`) and the stock of 2 phones, then run `npm run seed` again.
Expect: the URL still works (ids are catalog slugs like `google-pixel-9a`), 24 phones, no duplicates, sample reviews not doubled.

### 8.3 Demo account on the live site · human
Needs: the demo password from Carl (it is public on the portfolio).
Expect: login works; the profile note shows; no Edit Profile or Change Password buttons; checkout stays off (Stripe test mode only). The `demoReset` logs in Cloud Logging show one line of counts per hour and no emails or names.

## 9. Demo revamp (orders, profile, extras)

Setup: emulators + seed as in section 8; demo customer `demo@phonealone.test` / `demo12345`.

### 9.1 Catalog art and avatars · agent
1. Open `/` and scroll the whole catalog; open 3 product pages (one foldable, one flip).
2. Log in as the demo and look at the header and `/me`.
Expect: every card and product page shows a studio render (no broken images, no 404 in the network tab); the demo shows an illustrated avatar (no real face). In DevTools, block `/images/avatars/*` and reload: the default grey picture shows instead of a broken image.

### 9.2 My Orders cards and filters · agent
1. As the demo, open `/orders/me`.
2. Click the "Shipped (1)" and "Delivered (3)" tabs, then "All".
3. Register a new account and open `/orders/me`.
Expect: step 1 shows 5 cards with a thumbnail, date like "Dec 26, 2026", item count, a coloured status pill and a `$` total; step 2 shows only matching cards and the pressed tab is dark; step 3 shows the empty studio art, "No orders yet" and a "Browse phones" button.

### 9.3 Order detail · agent
1. Open a Delivered demo order, then the Processing one.
2. On the Delivered one click "Buy again", then "Review this phone".
Expect: step 1 shows a 4-step timeline (Placed, Paid, Shipped, Delivered) with dates, the address card and a payment summary; Processing shows Shipped and Delivered as "Pending" and no "Review this phone". Step 2 adds the phone to the cart (toast, cart count +1) and opens the product page with the review dialog already open.

### 9.4 Profile · agent
1. As the demo, open `/me`.
2. Log in as `shopper@phonealone.test`, open `/me`, click "Add address" (or "Edit address"), fill it in and Save; then start a checkout.
Expect: step 1 shows the avatar header, 3 stats (orders, spent in `$`, reviews), the demo address with "The demo address is read-only.", "My reviews" with an "Only you see this" tag, and the latest 3 orders; no Edit buttons. Step 2 saves (toast "Default address saved") and the Shipping form is prefilled with the new address.

### 9.5 Read-only demo admin · agent
1. Log in as `demo-admin@phonealone.test` / `demo12345` and open `/dashboard`, Products, Orders, Users and Reviews.
2. Try: edit a product and save, change an order status, delete a review, edit a user.
3. Open a customer order that is not a sample (place one as `shopper@phonealone.test` first) and the Users list.
Expect: step 1 every page loads with the note "Demo admin is read-only: changes are off…" on top; step 2 each attempt shows that message as an error toast and nothing changes (reload to check); step 3 real customers' emails show as `c***@…` and the street address and phone as "Hidden in the demo", while sample orders and the demo accounts show in full. As `admin@phonealone.test`, the same order shows the real address.

### 9.6 Compare phones · agent
1. On `/`, press the compare button (top right of a card) on 3 phones, then on a 4th.
2. Use the tray at the bottom: remove one, then click "Compare (2)".
3. On a product page press "Compare"; reload the page.
Expect: step 1 the 4th shows "You can compare up to 3 phones. Remove one first."; the tray lists the picked phones. Step 2 opens `/compare` with a table: price, rating, then Performance, Display, Camera, Battery, Build groups; the best value in each row is bold on green. Step 3 the button reads "In compare" and the pick survives the reload. With fewer than 2 phones, `/compare` shows "Pick at least two phones".

### 9.7 Wishlist · agent
1. Signed out, press the heart (top right of a card, above compare).
2. Log in as `demo@phonealone.test` / `demo12345`; look at the header heart, then press the heart on 2 more phones and on a product page ("Save").
3. Open `/wishlist` (header heart or account menu): press "Move to cart" on one phone, "Remove" on another; reload.
4. As `demo-admin@phonealone.test`, press a heart.
Expect: step 1 a toast "Log in to save phones to your wishlist" with a "Log in" button that opens `/login`, nothing saved. Step 2 the header heart shows the sample count, rises with each save and the hearts turn red (product page reads "Saved"). Step 3 the moved phone is in the cart (count +1) and gone from the list, the removed one is gone, both stay gone after reload; out-of-stock phones have "Move to cart" disabled; an empty list shows "No saved phones yet". Step 4 an error toast (read-only) and the heart turns back.

### 9.8 Find my phone · agent
1. On `/`, click "Find my phone" (next to "Browse phones").
2. Pick "Under $600", Next, "Battery", Next, then "Back" once and Next again, "Any size", Next, "No preference", "Show my matches".
3. Copy the address, open it in a new tab; then click "Start over".
4. Run it again with "No limit", "Foldable", "Any size", "Samsung".
Expect: step 1 opens `/find` with "Question 1 of 4" and Next disabled until a choice is made. Step 2 "Back" keeps "Battery" picked; results show 3 phones, each under $600 with "% match", reasons ("Within your budget", "… mAh battery, … W charging") and a link to the product. Step 3 the copied link opens straight on the same results; "Start over" goes back to question 1. Step 4 the Galaxy Z Fold7 and Z Flip7 come first with "Folds open into a tablet" / "Flips shut to pocket size" and "Made by Samsung". Keyboard only: arrow keys move between choices, Enter goes Next.

### 9.9 360° view · agent
1. Open any seeded phone's page (e.g. `/product/google-pixel-9a`) and click "360° view" (top left of the picture).
2. Drag the phone sideways; then Tab to it and press the arrow keys; use the ‹ › buttons.
3. Open a phone added in the admin (no seeded picture); try on a phone-size window.
Expect: step 1 a dialog "<name> in 360°" opens; the strip loads only now (Network tab: `/images/spin/<id>.webp`). Step 2 the phone turns smoothly in 30° steps and wraps round after 12 frames, keys and buttons too; the page does not scroll while dragging sideways. Step 3 no "360° view" button for admin-added phones; on a phone the button still sits on the picture.

### 9.10 Catalog sort, presets, badges · agent
1. On `/`, reload with the Network tab throttled ("Slow 4G").
2. Use "Sort by": "Price: low to high", then "Top rated".
3. Click the quick filters one by one: "Under $300", "Big battery", "Foldables", "Top rated", "256 GB+"; click the active one again.
4. In the sidebar set "Minimum battery" 6,000 mAh+, then tick "Foldables and flips only".
Expect: step 1 grey placeholder cards in the grid shape while loading (no spinner). Step 2 the order changes (cheapest first; then highest rating first). Step 3 one chip is dark at a time and the sidebar shows the same filter (price slider $1–$300, battery 5,500 mAh+, foldables ticked, 4+ stars, 256 GB+); Foldables shows only the Z Fold7, Z Flip7 and razr; clicking the active chip clears it. Step 4 "No phones match these filters." with "Clear filters". Cards show badges top left where they apply: "Only N left" (stock 1–5), "Out of stock", "Top rated" (4.6+ with 2+ reviews), "Foldable".

### 9.11 Product page specs, ratings, related · agent
1. Open `/product/google-pixel-9a`.
2. Scroll down past the description.
3. Click "Add to Cart", then the toast's "View cart"; look at the cart thumbnails.
Expect: step 1 specs in cards: Performance, Display, Camera, Battery, Build and software, with "Specs are approximate." below; a phone added in the admin without battery/charging shows no empty Battery card. Step 2 a rating summary (big score and 5→1 star bars that match the reviews listed), the reviews, then "You might also like" with up to 4 phones (same brand first, then similar price), never the phone itself. Step 3 the toast reads "<name> added to your cart" and "View cart" opens `/cart`; cart thumbnails sit on the phone's room colour. The footer says specs and prices are approximate.

### 9.12 Admin dashboard and spec fields · agent
1. Log in as `admin@phonealone.test` (or the demo admin) and open `/dashboard`.
2. Click a phone under "Low stock"; on its edit form look at the Specs box.
3. As `admin@phonealone.test`, add a `QA-TEST` product with Battery 5000, Charging 45, Refresh 120, Weight 190, Network 5G; then edit it, clear Battery and save.
Expect: step 1 four cards (Revenue, Orders, Average order, Users) with dollar amounts in `$1,234.56` format, a bar chart of the last 6 months (sample orders fill it), "Orders by status" counts that add up to Orders, and "Low stock" listing phones with 5 or fewer left (emptiest first, red "Out of stock"). Step 2 the edit form shows every spec including the optional ones filled in. Step 3 the product page shows the Battery card with "5,000 mAh, 45 W" and Network 5G; after clearing Battery the Battery row is gone, nothing else changes. As the demo admin, saving is refused (read-only).

### 9.13 Demo login, chip, tour, 404 · agent
1. In a fresh browser profile (or after clearing this site's localStorage on the PhoneAlone origin only), open `/`.
2. Click through the tips with Next, then "Close"; reload.
3. Open `/login`; click "Shopper demo". Then log out and click "Admin demo".
4. As the demo shopper, click the yellow "Demo" chip in the header; then open a 360° view, take the quiz, save a phone and open an order; reopen the chip.
5. Open `/this-does-not-exist`.
Expect: step 1 a "Tip 1 of 4" card bottom left ("Welcome to PhoneAlone"). Step 2 the last tip links "Try a demo account"; after Close and reload the tour stays gone. Step 3 each button signs straight in (shopper lands on `/`, admin lands on `/dashboard` with the read-only note); the section says data resets hourly. Step 4 the chip reads "Demo · resets hourly 0/5", the menu lists 5 things to try with links, and each one done shows a tick (count rises to 4/5 or 5/5). Step 5 "This room is empty" with the empty studio picture and "Browse phones" / "Find my phone" buttons. On the live site the demo buttons only appear if the owner set `VITE_DEMO_PASSWORD`.

### 9.14 Tablet and phone layout · agent
1. Set the window to 830 px wide; log in as the demo shopper and look at the header.
2. Open `/product/google-pixel-9a` at 700 px wide and at 390 px wide; scroll down slowly.
3. On `/` scroll to "Sort by" above the grid; open `/orders/me` at 830 px.
Expect: step 1 the logo, Demo chip, heart, cart and avatar fit on one row and the search box has its own full-width row below (no squeezed search, no cut-off name). Step 2 the phone picture sits above the brand and title and never covers them; no big empty gap above the picture. Step 3 "Sort by" is white and lines up with the menu; the Orders page lines up with the header's left edge.

### 9.15 Store confirm dialog and cart refresh · agent
1. As the demo shopper add 2 phones to the cart; on `/cart` click a bin icon, then "Cancel"; click it again, then "Remove".
2. As `admin@phonealone.test`, delete a `QA-TEST` product, order, review and user you created from the admin lists (Cancel first, then Delete).
3. In DevTools add a removed phone to the cart: `localStorage.cartItems` with an item whose `product` is `no-such-phone`; open `/cart`.
4. Signed in, click "Check out".
Expect: step 1 and 2 a centred PhoneAlone dialog ("Remove from cart?" / "Delete this …?") with Cancel and a red action button; never the browser's own pop-up; Cancel keeps the item. Step 3 a toast "Removed from your cart (no longer available): …" and the broken item is gone. Step 4 goes straight to Shipping (no login page flash).

### 9.16 Admin storefront is view-only · agent
1. Log out; on `/login` click "Admin demo".
2. Click the logo; open a phone; scroll the product page.
3. Open the account menu; then type `/cart`, `/wishlist`, `/orders/me`, `/me` and `/order/<any order id>` in the address bar.
4. Open the yellow "Demo" chip.
Expect: step 1 lands on `/dashboard`. Step 2 header shows a "Dashboard" button, no cart or heart; cards have no hearts; no welcome tips; the product page shows "Viewing as admin" with stock, "Manage product", "Moderate reviews" and Compare, and no Add to Cart, Save or "Submit Your Review". Step 3 menu shows "Signed in as admin" and Log out only (admin pages live in the admin menu, see 9.19); each typed shopper page goes to `/dashboard`, and the order link opens `/admin/order/<id>`. Step 4 lists 5 admin things to try (dashboard, process an order, edit form, masked users, 360°) and ticks them as you go; ticks are kept per role, so things the Shopper demo did in the same browser are not ticked here. In the Network tab no `/me/wishlist` request is made.

### 9.17 Admin tokens refused on shopper API · agent
1. Signed in as `admin@phonealone.test`, in the DevTools console run `fetch("/api/v1/orders/me", {headers: {Authorization: "Bearer " + await firebase.auth().currentUser.getIdToken()}})` (or replay any shopper request from the Network tab with the admin token): `/orders/me`, `/me/wishlist`, `PUT /review`, `POST /order/new`.
Expect: each answers 403 "Admin accounts browse the store view-only". The same requests with the demo shopper token still work. (Covered by `functions/test/customerOnly.test.js`.)

### 9.18 Fresh page after a deploy · quick
1. `curl -sI https://phonealone.web.app/` and `curl -sI https://phonealone.web.app/product/google-pixel-9a`; then the same for one `/assets/index-*.js` file named in the page.
Expect: the pages answer `Cache-Control: no-cache`; the hashed asset answers `public, max-age=31536000, immutable`; `/api/v1/products` keeps its own API header. After a deploy a normal reload shows the new build.

### 9.19 Admin menu (layout, badges, fold, phone tabs) · agent
1. Sign in with "Admin demo"; on `/dashboard` look at the dark menu on the left.
2. Click Products, then a phone's edit button; then Orders, Users, Reviews.
3. Hover each menu item; click the round arrow button at the top of the menu; reload; click it again.
4. Open the account menu (avatar, top right).
5. Resize to 375px wide (phone) and repeat step 2.
Expect: step 1 shows Dashboard, Products, Orders, Users, Reviews (no Products submenu) with red count badges on Products (low stock), Orders (Processing orders) and Reviews (2 stars or less); hovering a badge-carrying item explains the count. Step 2 the yellow highlight slides to the open item and stays on Products while editing a phone; the menu does not reload or flash between pages. All Products has a "New product" button. Step 3 icons animate on hover (9.20); the menu folds to icons (badges become corner dots, hovering shows the name), stays folded after reload, and unfolds again. Step 4 shows only "Signed in as admin" and Log out. Step 5 the menu is a scrollable row of icon tabs above the page, the open tab is yellow, and no page content is hidden under it. With reduced motion on, nothing slides or tilts.

### 9.20 Admin clay icons (Blender) · agent
1. Sign in with "Admin demo"; look at the menu icons on `/dashboard`.
2. Hover each menu item for 2 seconds; then Tab through the menu with the keyboard.
3. Open All Products and hover the "New product" button.
4. Fold the menu (round arrow button), then resize to 375px wide.
5. Turn on reduced motion (OS setting or DevTools > Rendering > prefers-reduced-motion) and hover again.
Expect: step 1 shows soft 3D clay icons in pastel room colours (bar chart, phone, box, two people, star), sharp and not cut off, on the dark menu and on the yellow highlight. Step 2 each icon loops a short animation while hovered or focused (bars rise and fall, phone turns, box lid opens, people bob, star flips) and settles back to the still icon when the pointer leaves. Step 3 the button shows a phone with a plus that spins on hover. Step 4 icons stay crisp and centred when folded and in the phone tab row. Step 5 icons stay still. In the Network tab each icon is one small `/images/admin/<name>.webp` (under 10 KB); screen readers do not announce the icons.

### 9.21 Admin All Products table · agent
1. Sign in with "Admin demo"; open All Products from the menu.
2. Type "pixel" in Search, clear it; pick a brand; switch "Low stock only" on; then pick each Sort option.
3. Set filters that match nothing, then press "Clear filters".
4. On one row hover/press each action: Edit, View in store, Reviews, Delete (Cancel first). Confirm Delete only on a `QA-TEST Phone` you created as `admin@phonealone.test` (5.4): first as the demo admin, then as `admin@phonealone.test`.
5. Resize to 375px wide; turn on reduced motion.
Expect: step 1 a table with picture (in the phone's room colours), name with brand under it, price as `$1,299.00`, stock number with a bar (red with a "Low"/"Out" tag at 5 or less), star rating with the number, review count, and four icon buttons; "Showing N of M products" above; the clay "New product" button still animates. Products load once (Network: one `/admin/products` call when opening the page). Step 2 the list and count update at once; the low-stock switch shows the same count as the menu's Products badge. Step 3 "No products match these filters." and the button restores all phones. Step 4 Edit opens the product form, View in store opens the product page in a new tab, Reviews opens `/admin/reviews?product=<id>` with that phone's reviews already loaded, Delete asks in the store dialog; as demo admin the delete is refused with a toast (403) and the phone stays; as `admin@phonealone.test` it disappears from the list and from `/`. Step 5 the toolbar stacks (below 576px Search, Brand, Sort and Low stock each get a full-width row and the closed Sort shows its whole label, e.g. "Stock: lowest first"), the table scrolls sideways inside its card, nothing overflows the page; bars do not animate with reduced motion.

### 9.22 Admin reviews feed · agent
1. Sign in with "Admin demo"; open Reviews from the menu.
2. Pick a phone in "Phone", then "All phones"; type a reviewer name, then a word from a comment, in Search; pick each Sort option.
3. Press a star bar (e.g. 2★), press it again, then "All stars".
4. From All Products press a phone's Reviews button; then pick a phone with no reviews.
5. Press Delete on a review (Cancel first, then Delete).
6. Resize to 375px wide; turn on reduced motion.
Expect: step 1 one card per review, newest first: the phone picture in its room colours, phone name (links to its edit form) with brand, the date ("Dec 26, 2026"; older reviews without a date show "No date" and sort last), reviewer initials + name, stars and the comment; 1–2 star cards have a red left edge, others yellow; demo-account reviews carry "Demo, hidden from shoppers". The side card shows the average (demo reviews not counted, note says so), the review total and a 5★–1★ bar chart. Network: one `/admin/reviews` call. Step 2 the URL gets/loses `?product=<id>`, the picker lists every phone A–Z with its review count, list, count ("Showing N of M reviews") and bars follow. Step 3 the bar is highlighted and only that star count shows; pressing it again or "All stars" shows all. Step 4 the phone is pre-selected; a phone without reviews shows "No reviews for this phone yet." and "Clear filters". Step 5 the store dialog asks first; as demo admin the delete is refused with a toast (403) and the review stays; as the real admin it disappears and the phone's rating and the menu badge update. Step 6 the summary card moves above the feed, the delete button sits under the text, nothing overflows; cards and bars do not animate with reduced motion.



### 9.23 Admin orders, order stepper, users, product form · agent
1. Sign in with "Admin demo"; open Orders from the menu. Press each status chip (Processing, Shipped, Delivered, All); type a customer name, then part of an order number, in Search; pick each Sort option.
2. Open a Processing order (eye button or the order number). Press "Mark as Shipped". Writable branch: use your own `qa-test-…` order from `npm run qa:order`, first as the demo admin, then as `admin@phonealone.test`.
3. Open Users. Type a name, then an email, in Search; pick "Admins", then "Shoppers" in Role; pick each Sort.
4. Open All Products → New product; then Edit on any phone. Change the name and press "Save changes".
5. Resize to 375px wide on Orders, an order page and Users; turn on reduced motion.
Expect: step 1 table columns Order (#last 6 of the id), Customer (name + email), Date ("Dec 26, 2026"), Items, Amount, Status; status pills amber Processing / blue Shipped / green Delivered; each chip shows its count and the pressed one turns dark; "Showing N of M orders" follows; no matches shows "No orders match these filters." with "Clear filters". Step 2 the stepper shows Processing → Shipped → Delivered with dates under reached steps, the current step dark with a ring; only forward buttons show (none on Delivered: "Delivered orders are final."); as demo admin the update is refused with a toast (403) and nothing changes; as the real admin the stepper moves to Shipped and the menu's Processing badge drops by one. Step 3 rows show the avatar (default picture when none), name, email, a role pill (Admin dark, Shopper grey, "Demo shopper" / "Demo admin" yellow) and the join date; count line follows the filters. Step 4 both pages show the same form (name, price, stock, seller, brand, the Specs box, description, images); Edit is filled in, with the current pictures; choosing new pictures previews them and the help text says they replace the current ones; demo admin save is refused (403); real admin save returns to All Products with the new name. Step 5 orders and users rows become cards (labelled fields, nothing runs off the screen), the order page stacks (stepper, customer, items, payment, status); the current step does not pop with reduced motion.

### 9.24 Visual parity after the CSS split · agent
1. On the emulators, open Home, a product page, Cart (empty and with one phone), Shipping, Login, the Find my phone quiz and the admin Dashboard and All Products as "Admin demo".
2. Repeat at 375 × 812, and once with reduced motion on.
Expect: every page looks as in the last passing report (colours, spacing, header row, cart row grid, rooms, stat cards, focus rings); no unstyled or missing parts; no CSS 404 in the network tab. The split (`frontend/src/styles/*.css`, imported by `App.css`) builds byte-identical CSS, so any difference is a finding.

### 9.25 Refactor parity: All Products, cart, checkout, account forms · agent
1. As "Admin demo", open All Products at desktop width and at 375 × 812; search, filter, sort, clear filters.
2. As the demo shopper, add two phones, change quantities (stops at 1 and at stock), remove one (confirm dialog), check out to Confirm order.
3. On Confirm order, read the line totals and Subtotal / Shipping / Tax / Total; press "Proceed to Payment".
4. Signed out, open `/register`; then as `shopper@phonealone.test` (emulators) open `/me/update`; click the "Name" label, then "Avatar"; pick a picture, then open the picker and cancel.
5. As `admin@phonealone.test` (emulators), open a user from All Users and change the role on a QA-TEST user only.
Expect: step 1 the table looks as in 9.21 (frame, uppercase header, hover, stock bars) and on phones keeps its columns and scrolls sideways (it does not turn into cards); "Showing N of M products". Step 2 the cart looks and works as before (3.1, 3.2, 9.15). Step 3 prices use the store format ("$1,299.00", "$0.00"), free shipping over $200, tax 5%; Payment shows the same total. Step 4 forms look as before; the Name label focuses the Name field, the Avatar label the file picker; the preview updates; cancelling changes nothing and logs no error. Step 5 the save returns to All Users with the new role; the demo admin is refused with a toast and stays.
