# QA queue

Codex: take the first `todo` line, set it to `running`, run its checks (`CHECKLIST.md`), then set `done → reports/<file>.md`. Re-test `fixed` findings before any line.
Claude: after building, add a line at the end of **Next** with the new/changed check IDs and the commit. Don't reorder lines Codex is running.

Format: `- [status] Q<n> · <checks> · built in <commit> · <note>`
Status: `todo` · `running` · `done → reports/…` · `blocked: <why>`

## Next

- [todo] Q1 · 1.1–1.6, 2.1–2.3, 3.1–3.6, 4.1–4.3, 5.1–5.4, 6.1–6.3 · built in 8961acb · portfolio pass: UI refresh, a11y, brands API, rating/country/session fixes. 4.1: try logout 3 times.
- [todo] Q2 · 1.1–1.6, 2.1, 3.1, 6.1–6.3, 6.5, 6.6 · built in 93fd7ee · rooms redesign: Blender renders, new layout, fonts, room colours, empty-cart room.
- [todo] Q3 · 7.1, 7.2 · built in <deploy> · live deploy: CDN cache, per-IP rate limits, billing kill switch.

## Blocked (needs the owner first)

- [blocked: needs Stripe test keys] 3.7 real Stripe test payment

## Owner only (`human`)

- 3.7 Stripe test payment once keys are in `functions/.secret.local` and `frontend/.env.development.local`
- 6.4 overall look on desktop and phone (now the rooms design)
- 7.3 admin on the live site · 7.4 kill switch wired to the budget
