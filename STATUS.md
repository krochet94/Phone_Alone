# Status: Phone_Alone revamp (updated 2026-12-25)

`origin/main` = `revamp` (pushed 2026-12-25 after the demo account deploy, CI green). History from `ad8416d` on was rewritten 2026-12-25 on Carl's OK (author krochet94 with the GitHub noreply email, no Claude co-author lines). Local backup branch `backup/pre-rewrite-2026-12-25` (delete once happy). Work continues on `revamp`; push (`revamp:main`) only when Carl says so.

## Done recently
- **Portfolio demo account guards (2026-12-25, deployed functions + hosting):** `DEMO_UID` config (`functions/.env.<id>`, git-ignored) locks one customer: 403 on profile update, admin edit/delete; never admin; UI hides profile/password/reset email. Its reviews are hidden from the public and not counted. Hourly `demoReset` restores credentials (recreates if deleted), deletes its reviews and its orders older than 24 h (stock returned). `scripts/make-demo.js` creates the account. README → "Portfolio demo account".
- **GitHub cleanup (2026-12-25):** Vercel disconnected by Carl; old environments and all 36 Vercel/Cyclic deployment records deleted; repo description, website (phonealone.web.app) and topics updated. `gh` active account is now `krochet94` (`carl-aragoncillo_VIT` still logged in for Vitura). Global: no Claude attribution in commits/PRs (`~/.claude/settings.json` + CLAUDE.md), `~/.gitconfig.personal` = krochet94 + noreply email.
- **Cleanup (2026-12-25, pushed to main `1f687e4`, CI green, Hosting deployed):** `554d7f5` in-range dep updates + root audit fix; `5bbd568` removed CRA manifest/icons, old Huawei photos, unused logo, stale ignore lines; local `backend/` folder deleted (Carl OK). Repo has no Vercel config left. depcheck/knip: no unused packages or files. All checks green.
- **Deployed:** live at https://phonealone.web.app (Firebase project `phonealone`, alias `prod`).
  - Firestore is in asia-southeast1, the same region as the API. The Storage bucket is in US-CENTRAL1, where the free tier applies; only admin uploads use it.
  - Web app "PhoneAlone Web" config is in `frontend/.env.production.local` (git-ignored). The Stripe publishable key is empty, so checkout is off.
  - `STRIPE_SECRET_KEY` = `sk_test_placeholder` (v1).
  - Artifact Registry cleanup policy: images are deleted after 1 day.
  - Seeded by Carl with the full seed: 11 phones, 3 demo reviews, accounts `admin1@phonealone.test` (admin) and `customer1@phonealone.test` (user). Passwords are Carl's only. The seed needed `GOOGLE_CLOUD_QUOTA_PROJECT=phonealone` (README step 7).
  - Checked live: catalog, product page with both room views, cart, login page, admin API 401, no console errors.
- **Cost guards:** see README → Deploy → Cost guards.
  - CDN caching on the public catalog (a repeat request was a `HIT` from the MNL edge).
  - Per-IP rate limits: 300 per 5 min, and 20 per 15 min on sign-up, checkout and reviews. Keyed on `fastly-client-ip`; verified to count per visitor, not per edge node.
  - Billing kill switch `billingKillSwitch` unlinks billing at $10 a month. It runs as SA `billing-kill-switch@` (Project Billing Manager + run.invoker). A $1.23 test message was ignored correctly; the disable path is unit-tested only. Carl connected the budget to the `billing-alerts` topic.
- Seed: `SEED_PRODUCTS_ONLY=1` mode. `functions/scripts/make-admin.js <email>` promotes a self-registered account.
- Tests: API 39/39 (13 in `test/demo.test.js`), frontend 51/51, lint clean, build OK.
- Q4 fixes (`ae695fa`, deployed): mobile cart "+" no longer covered (F-003); the payments-off page keeps the step bar (F-005); checklist matches the rooms design (F-001/2/4/6).
- Rooms redesign (`80cab90`): Blender room per phone, real brands as stylised illustrations. `design/blender/render.py` renders them (about 4 min on GPU).

## In progress: demo revamp (plan approved by Carl 2026-12-28, defaults)
Plan: side-session notes `phonealone-demo-revamp-plan-2026-12-27.md`. Local commits on `revamp`, not pushed or deployed:
- P1 `c3ae967` lived-in demo data: stable product ids + in-place seed, `sampleData.js`, demoReset restores the demo's avatar/address/3 reviews/5 orders hourly (sample orders never touch stock), `PUT /me/shipping`, `GET /me/reviews`, checkout prefill.
- P2 `9df1126` 24 phones, 16 brands, optional specs (battery, charging, refresh, weight, network).
- P3 `9857901` calm studio Blender scene (preview sent; full render waits for Carl's OK). Site images for the new ids do not exist yet.
- Next: full render + avatars, P4 Orders/Profile, P5 other sections, P6 engaging touches (tour, checklist, one-click demo login), extra features Carl picks, P7 QA docs. Prod: Carl runs the seed refresh (README step 7) after deploy.

## Next up
0. **Demo account live:** `demo@phonealone.test` (password chosen by Carl, public on purpose; in secret `DEMO_PASSWORD` v1). `DEMO_UID` in git-ignored `functions/.env.phonealone`. Two manual `demoReset` runs: first restored credentials (no prior state), second a no-op; logs hold counts only. Login sent to the Portfolio session. Left: Carl's live check QA 8.3, Codex Q7, push `revamp`.
1. Carl looks at the redesign (QA check 6.4, `human`).
2. **Live admin UI:** Carl logs in as `admin1@phonealone.test` and checks the admin pages (QA 7.3). Admin role confirmed in Firestore, and the admin API returns 401 when logged out. Not checked live with a token: that needs the Token Creator IAM role.
3. Stripe end-to-end checkout once Carl has test keys.
4. **Carl said the build is finished (2026-12-25)**, so next is:
   - Job-hunt (`C:\Users\carlj\Documents\Work\job-hunt`): read its CLAUDE.md, ask before adding PhoneAlone to `profile/base-resume.json` and `profile/linkedin.md`, refresh the `master-profile.md` entry (26 API + 47 frontend tests, Codex QA regression all verified, rooms redesign, live on Firebase with cost guards), and update its STATUS.md.
   - Then the Portfolio site (`C:\Users\carlj\Desktop\WebDev\Personal\Portfolio`): review it, propose a plan featuring CoreLIS, TeachSmartSolution and PhoneAlone, and get Carl's OK before building.

## QA
- Q4 full regression (`da15cd0`) found F-001–F-006; fixed in `ae695fa`. Q5 re-check (`d2446be`): all 8 checks passed, all six findings `verified`. Q6 smoke after the dep updates (`66af90f`): all 6 checks passed, live catalog and cart included. No open findings, queue empty. AGENTS.md now allows read-only live checks (section 7).
- Q4 fixes deployed 2026-12-25 (Hosting only, `--only hosting`; backend unchanged since `4d4abd9`). Live CSS has the new cart grid and the PaymentsDisabled chunk returns 200.

## Blockers / waiting on owner
- Stripe test keys (Carl sets the secret himself, then redeploy with the pk in `.env.production.local`).
- Rotate the leaked MongoDB Atlas user and PayPal sandbox secret. They're still in the public git history; this is the most urgent item. Carl has been reminded once this session.
- Rewrite git history (force push) to drop the old secrets and seller names? Carl's call.
- `firebase-tools` 16 (fixes 14 moderate audit warnings in the CLI's tree) needs Java 25: bump CI `java-version` and local Java first.

## Decisions to remember
- **The portfolio demo-login entry for PhoneAlone must be removed before Stripe goes live.** The demo password is public; checkout must stay test-mode while it is listed.
- All-Firebase on Blaze (Hosting, Cloud Function `api` in asia-southeast1, Firestore, Auth, Storage, Stripe PaymentIntents). Deploy with `--project prod`; emulators and tests pin `demo-phone-alone`.
- Spending ceiling: $5 budget email, $10 kill switch. Never seed or create prod accounts with passwords Claude picks.
- The API owns the brand list.
- Room label text is white or ink, whichever reaches 4.5:1 on the floor colour (`textOn` in `lib/room.js`).
- The Functions emulator can time out on its first load ("Timeout after 10000"). Restart it; the code loads in under 1 s.
- The dev origin localhost:5173 is shared with Venzync. Never clear its localStorage; only `cartItems` and `shippingInfo` belong to PhoneAlone.
