# Status: Phone_Alone revamp (updated 2026-12-24)

`origin/main` = `d6f6f61` (CI green). Work continues on `revamp` (tip `65d9255`, not pushed). Push only when Carl says so.

## Done recently
- **Rooms redesign** `93fd7ee`: "Every phone gets its own room".
  - Ink "building" frame with a lobby headline, a filter desk and one coloured room per phone.
  - Product page shows the phone's room (back and front views) next to a spec grid. The empty cart shows an empty room.
  - Light header with a CSS logo mark; admin stat cards in room colours. Fonts: Gabarito and Instrument Sans (fontsource).
- **Real brands (Carl's choice):** the 11 seed phones are unchanged. The renders are stylised illustrations, and the footer says so and disclaims any affiliation.
- **Art:** `design/blender/render.py` runs background Blender in a new .blend (git-ignored), so Carl's open scenes are untouched. Output goes to `frontend/public/images/rooms/`. The full set takes about 4 min on the RTX 3050.
- **Data:** seed images point at the renders, and `room: {wall, floor}` holds each phone's colours. `seed.js` copies `room`. Admin-added phones get the default room (`frontend/src/lib/room.js`).
- **Verified:** frontend 45/45 (new `room.test.jsx` with axe), API 21/21, lint clean, build OK. Checked in the browser on emulators: home on desktop and at 375 px, the product page and the empty cart.

## In progress
- Nothing uncommitted.

## Next up
1. Carl looks at the redesign (QA check 6.4, `human`).
2. **Deploy** (README → Deploy):
   - Carl creates the Firebase project on Blaze with a ~$5 budget alert and sends the project ID.
   - Then run `firebase use --add`. Carl enables Auth (Email/Password), Firestore and Storage, and sets the `STRIPE_SECRET_KEY` secret himself (`sk_test_placeholder` is OK until he has Stripe test keys).
   - Deploy, seed production, and verify the live site.
3. Stripe end-to-end checkout once Carl has test keys.
4. After Carl says the build is finished:
   - Job-hunt (`C:\Users\carlj\Documents\Work\job-hunt`): read its CLAUDE.md, ask before adding PhoneAlone to `profile/base-resume.json` and `profile/linkedin.md`, refresh the `master-profile.md` entry (21 API + 45 frontend tests, rooms redesign), and update its STATUS.md.
   - Then the Portfolio site (`C:\Users\carlj\Desktop\WebDev\Personal\Portfolio`): review it, propose a plan featuring CoreLIS, TeachSmartSolution and PhoneAlone, and get Carl's OK before building.

## QA
- No findings yet (`docs/qa/findings/` is empty).
- Queue: Q1 todo (`8961acb`) and Q2 todo (`93fd7ee`, rooms design: 6.5, 6.6 and others). Codex hasn't run either.

## Blockers / waiting on owner
- Firebase project ID and Stripe test keys.
- Rotate the leaked MongoDB Atlas user and PayPal sandbox secret. They're still in the public git history; this is the most urgent item. Carl has been reminded once this session.
- Push `revamp` to `main`? Rewrite git history (force push) to drop the old secrets and seller names? Both are Carl's call.
- `backend/config/config.env` (old local secrets, git-ignored) is still on disk.

## Decisions to remember
- All-Firebase on Blaze (Hosting, Cloud Function `api` in asia-southeast1, Firestore, Auth, Storage, Stripe PaymentIntents).
- The API owns the brand list.
- Room label text is white or ink, whichever reaches 4.5:1 on the floor colour (`textOn` in `lib/room.js`).
- The Functions emulator can time out on its first load ("Timeout after 10000"). Restart it; the code loads in under 1 s.
- The dev origin localhost:5173 is shared with Venzync. Never clear its localStorage; only `cartItems` and `shippingInfo` belong to PhoneAlone.
