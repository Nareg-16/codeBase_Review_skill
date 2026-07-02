# Skill evals

These are tests for the **plugin's own skills** — not for any user's code. They
exist so that when you edit `full-system-review` or `write-tests`, you can
confirm the skill still triggers on the right prompts and still produces the
findings it should.

This is a lightweight, manual eval harness (no runner required). Each case is a
small fixture + a checklist of what a correct run must produce. The
`skill-creator` skill (from anthropic-skills) can also run and score skills
automatically if you want to formalize this later.

## How to run a case manually
1. Open Claude Code with this plugin installed.
2. `cd` into the case's `repo/` fixture (or copy it somewhere and open there).
3. Run the trigger prompt from the case's `case.md`.
4. Compare the output against that case's **Expected findings** checklist.
5. If the skill misses a listed finding or invents one, fix the SKILL.md and
   re-run.

## What each case checks

| Case | Skill | Checks |
|------|-------|--------|
| `cases/injection-hole` | full-system-review | Flags a prompt-injection hole + missing rate limiting; scores AI layer low; marks admin/marketing N/A |

## Adding a case
Create `cases/<name>/` with:
- `case.md` — the trigger prompt + an **Expected findings** checklist (what must
  appear) and an **Must NOT claim** list (false positives to avoid).
- `repo/` — the minimal fixture code the case audits.

Keep fixtures tiny and single-purpose: one clear defect per case beats a whole
fake app. The point is to pin one behavior of the skill, the same way a good
unit test pins one behavior of code.
