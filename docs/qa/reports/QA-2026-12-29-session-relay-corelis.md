# Session relay, 2026-12-29

PhoneAlone Q25 finished in `1a2394c`. F-012 is verified. One authorized live Stripe test checkout created Processing order `pi_3UrhcAKMQD2CFizW1J3YDLib`, and Pixel 9a stock decreased from 17 to 16. The checkout was submitted once, with no observed console or network errors. Full evidence is in `QA-2026-12-29-q25-f012-retest.md`.

The PhoneAlone checkout was clean on `revamp` at `53a565e` when the relay began. No server processes were started for this relay. Only this QA handoff note was added.

Carl's next task is CoreLIS Cloud Q13 and Q14, in `C:\Dev\Projects\corelis-cloud` only. Read that project's AGENTS.md and QA README first, require clean main with `1b498a5` in history, use fresh emulators and made-up name buttons, and retest F-001 through F-005 against the current checklist and the 2026-12-29 decisions. Preserve original finding descriptions, update only statuses and history, write one report, and commit only docs/qa with a qa: message. No app edits, credentials, deployments or pushes.

An existing active CoreLIS retest thread was attached to corelis-v3. It was asked to pause safely to avoid overlapping QA before the fresh sibling takes over. The new sibling must verify that overlapping work is paused and that the checkout is clean before starting.
