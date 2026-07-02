---
description: Write a risk-prioritized test suite for the code the audit flagged as fragile or load-bearing.
---

Harden this codebase by writing the tests that matter, using the **write-tests**
skill.

$ARGUMENTS

Invoke the `write-tests` skill now. If a `SYSTEM_REVIEW.md` from a prior audit
exists in the repo, read its "Action plan" and fragile/load-bearing findings
first and target those modules. If the user named specific files in the
arguments above, focus there. Detect the project's test runner, match the repo's
existing test style, write tests for the highest-risk untested code, run them,
and report coverage, any bugs surfaced, and residual risk.

Never weaken an assertion to make a real bug pass — surface the bug instead.
