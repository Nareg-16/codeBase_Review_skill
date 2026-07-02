# production-readiness (Claude Code plugin)

A **review-and-harden toolkit** for taking an early-stage codebase to scale.
Read-only audit of the whole system, then write the tests to harden what the
audit flags. Stack-agnostic; safe to run on a repo you didn't write.

## What's inside

| Component | What it does |
|-----------|--------------|
| **skill: full-system-review** | Whole-product audit across every surface — marketing site, user app/dashboard, admin panel, backend, AI/LLM layer, data, infra. Scores each area, gives a P0/P1/P2 action plan, and assesses the roadmap. Saves `SYSTEM_REVIEW.md`. |
| **skill: write-tests** | Generates a risk-prioritized test suite: triages code by risk, writes tests in the repo's own style, runs them, reports coverage + bugs found. |
| **command: `/audit`** | Runs the full-system-review skill. Optional path/surface argument. |
| **command: `/harden`** | Runs write-tests, targeting whatever the last audit flagged. |
| **agent: `auditor`** | Read-only sub-agent for fanning out over a large monorepo in parallel. |
| **tests/** | Evals for the skills themselves (see `tests/README.md`). |

## Typical workflow
1. `/audit` → get `SYSTEM_REVIEW.md` with scores, findings, and a plan.
2. Fix the P0 items.
3. `/harden` → write tests for the fragile code the audit named.

## Safety
- The audit is **read-only**: it never runs the target code, installs anything,
  or touches production. Findings that depend on deploy-time state are marked
  "worth checking."
- `write-tests` only adds/edits test files and runs the test suite.

## Install
See the repository root [README](../README.md) for marketplace install steps.
