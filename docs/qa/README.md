# QA loop: Claude builds, Codex tests

Everything here is written so an agent with no chat history can pick it up.

## The loop
1. **Claude** builds or fixes, runs typecheck/lint/test, does the `quick` checks itself, commits, and adds the new/changed check IDs to `QUEUE.md` (with the commit).
2. **Codex** (OpenAI Codex desktop, rules in `/AGENTS.md`) takes the next `todo` line in `QUEUE.md`, runs those `agent` checks from `CHECKLIST.md` on the test data `AGENTS.md` names, and writes a report in `reports/`.
3. Every failure becomes a finding file in `findings/` (`status: open`), with a screenshot in `evidence/`.
4. **Claude**, at the start of each session, fixes `open`/`reopened` findings and sets them `fixed (<commit>)`.
5. Codex re-tests `fixed` findings first on its next run → `verified` or `reopened`. `human` checks go to the owner (bottom of `QUEUE.md`).

## Files
- `CHECKLIST.md`: every check (stable ID, steps, expected result, tag `agent` / `quick` / `human`).
- `QUEUE.md`: what to test next, in order, with status.
- `findings/`: one file per bug; format in `findings/README.md`.
- `reports/`: one report per run; `reports/TEMPLATE.md`.
- `evidence/`: screenshots and captured files.

## Start prompt for Codex desktop

Open the folder `C:\Users\carlj\Desktop\WebDev\Personal\Phone_Alone` in Codex, then paste:

```text
You are the QA tester for PhoneAlone. Read AGENTS.md first and follow its rules exactly: test only on the local Firebase emulators with the seeded demo data, never edit app code, never type passwords or PINs, never push.
Then: 1) re-test every docs/qa/findings/F-*.md with status "fixed"; 2) take the first "todo" line in docs/qa/QUEUE.md, mark it "running", and run its checks from docs/qa/CHECKLIST.md.
Write a finding file for every failure, a report from docs/qa/reports/TEMPLATE.md, set the queue line to "done", undo any settings you changed, and commit only docs/qa.
If a screen needs a sign-in, stop and ask me. When done, tell me in 3 short lines: passed, failed (finding IDs), what needs me. Then continue with the next "todo" line unless I say stop.
```

## Owner one-time setup
1. In Codex: open folder `C:\Users\carlj\Desktop\WebDev\Personal\Phone_Alone`; trust it. Approve MCP servers if asked.
2. First run: sign in yourself wherever Codex stops and asks (it never types passwords).
3. Make sure Java 21+ is installed (the Firestore and Storage emulators need it). No other setup: the emulators and `npm run seed` create all test data.
