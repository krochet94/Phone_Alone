# QA findings

One file per finding: `F-001.md`, `F-002.md`, … (next free number, never reused).

- **Codex** creates findings and sets `verified` / `reopened` after a re-test.
- **Claude** only changes the `status:` and `fix:` lines (and adds a history line). Claude never deletes or rewrites a finding.
- A finding is never deleted. Wrong finding → status `verified` with a history line "not a bug: …".

## Status flow

```
open ──(Claude fixes, commits)──> fixed ──(Codex re-tests)──> verified
                                    └──(still broken)──> reopened ──> fixed ──> …
```

| Status | Meaning | Who sets it |
|---|---|---|
| `open` | New, not fixed | Codex |
| `fixed` | Fixed in a commit, **needs re-test** (write the commit: `fixed (abc1234)`) | Claude |
| `verified` | Re-tested and passes | Codex |
| `reopened` | Re-tested and still fails (say what's still wrong in history) | Codex |
| `wontfix` | Owner decided not to fix (quote his decision) | Claude, only on the owner's word |

## Severity

- **blocker**: the app can't be used for its main job, money or records are wrong, data is lost, real (non-test) data got changed, or a security/permission hole.
- **major**: a feature doesn't do what the checklist says, but there is a workaround.
- **minor**: wording, layout, small display issues.

## Template (copy this)

```markdown
# F-001: <short title, what is wrong>

status: open
severity: major
check: 3.4
found: 2026-12-10 by Codex, build <git short hash>
where: <dev server / build / profile>
data: <test account or data used>

## Steps
1. …
2. …

## Expected
<exact text from the checklist>

## Actual
<what happened; exact on-screen text in quotes>

## Evidence
- docs/qa/evidence/F-001-1.png
- console: <error line, if any>

## Suggested fix
<optional, one or two lines; a guess is fine, say so>

fix: <Claude: commit hash + one line>

## History
- 2026-12-10 Codex: found.
```
