---
name: write-tests
description: >-
  Generate a focused, risk-prioritized test suite for an existing codebase.
  Pairs with full-system-review: after an audit flags fragile or load-bearing
  code with no coverage, use this to write the tests that pin those risks down.
  Use this whenever the user wants to add or write tests, increase coverage,
  "test this file/module/project", "cover this with tests", set up testing for
  a project that has none, or find out what parts of their code are fragile and
  untested — even if they don't name a specific framework. The skill detects the
  project's language and test runner, matches the repo's existing test style,
  triages the code by risk (what's solid, what's load-bearing, what's likely to
  break), writes tests where they matter most, runs them, and reports what's
  covered and what risk remains. Works across stacks (Vitest, Jest, pytest, Go,
  etc.). Do NOT use it merely to run an existing suite or fix one failing test —
  it is for authoring new tests.
---

# Test Writer

The goal is not "more tests" — it's **the tests that would actually catch a
regression before a user does**. A suite of 200 assertions on trivial getters is
worse than 15 that pin down the rules your product can't afford to break. So the
work is mostly judgment: figure out what matters, then write tests that pin it
down in the repo's own idiom.

Work in this order. Each step feeds the next.

## 1. Orient — learn the project before writing anything

You cannot write tests that fit a project you haven't read. Spend the first few
minutes building a map:

- **Language & test stack.** Look at `package.json`, `pyproject.toml`/`setup.cfg`,
  `go.mod`, `Cargo.toml`, etc. Identify the test framework and the *exact command*
  to run tests (e.g. `npm test`, `npx vitest run`, `pytest -q`, `go test ./...`).
  If there's no framework yet, see `references/frameworks.md` for how to add a
  minimal, idiomatic setup — but confirm the choice with the user first, since it
  adds a dependency.
- **The test environment**, before you write a line for any module that touches
  the DOM or other ambient globals. A JS runner configured for `node` (check the
  vitest/jest config) has no `window`/`navigator`/`document`; one set to
  `jsdom`/`happy-dom` does. Knowing this up front decides whether you stub those
  globals or get them for free — it's the single most consequential fact for
  browser-facing code, and the easiest to discover too late.
- **Existing conventions.** If the repo already has tests, read one or two in
  full. Mirror what you find: file naming and location (co-located `foo.test.ts`
  vs. a `tests/` tree), import style, how fixtures are built, how external
  dependencies are mocked, how cases are named and grouped. The fastest way to
  produce tests that feel native is to imitate a good example that's already
  there. **Match it; don't impose your own house style.** But scope a project's
  conventions to what the target module actually uses — a repo-wide rule like
  "read the framework docs before writing code" matters for code that calls that
  framework, not for a pure-logic helper that imports none of it. Don't burn time
  honoring a convention the module under test never touches.
- **What the code actually does.** Read the modules you're about to test. You
  need to understand the real behavior to assert on it — never guess an API from
  its name.

If the project has unusual conventions (a custom test harness, a framework that
deviates from defaults, a "read the docs first" note), honor them. When in doubt
about how something is meant to run, check before assuming.

## 2. Triage by risk — decide *what* to test

This is the step that makes the suite worth having. Read the code with one
question in mind: **if this broke, who would get hurt and how badly?** Sort what
you find into three buckets:

- **Solid and already covered** — skip it. Re-testing well-covered, stable code
  is busywork. Note it as covered and move on.
- **Load-bearing logic** — the core rules the product depends on: the scoring
  function that decides what a user sees, the money math, the permission check,
  the state machine. These deserve the most thorough tests, including the
  boundary and tie-breaking cases that are easy to get subtly wrong.
- **Fragile / likely-to-break** — the places bugs love to hide:
  - error handling and fallbacks (does a failed dependency degrade gracefully, or
    throw a 500 / crash the UI?)
  - boundaries and edge inputs (empty, null, zero, negative, max, duplicates,
    unicode, off-by-one)
  - external-dependency seams (network, DB, filesystem, clock, randomness, LLM
    calls) — untested because they're annoying to set up, which is exactly why
    they break
  - security-sensitive paths (auth, input validation, injection surfaces)
  - recently or frequently changed code (check `git log`/`git blame` if useful) —
    churn correlates with bugs

State your triage briefly before writing, so the user can redirect you. A short
list — "I'll focus on X and Y because they're load-bearing and currently
untested; Z looks fragile around its error path; I'll skip W, it's trivial and
stable" — is enough. Scale the depth to the request: "add a couple tests for this
file" is not "set up testing for the whole project."

## 3. Write tests that earn their place

Each test should assert a **behavior or invariant a future change could
plausibly violate** — not the implementation as it happens to be written today.

- **Pin the contract, not the internals.** Test what the function promises
  (inputs → outputs, error conditions, side effects), so a legitimate refactor
  keeps the test green and a real regression turns it red. Tests that break on
  every refactor get deleted; tests that never break catch nothing.
- **Pick the right kind of test per target.** Pure logic → fast unit tests driven
  by small fixtures. Code with external seams → mock the seam and assert the
  contract (status codes, fallbacks, retries). UI components → render and assert
  on what the user sees, not internal state. Don't reach for a heavy integration
  test where a unit test would pin the same rule.
- **Make each case sharp and independent.** One reason to fail per test. Clear
  arrange/act/assert. No shared mutable state leaking between cases (reset in
  `beforeEach` or equivalent). A failure message should point at the cause.
- **Cover the unhappy paths, not just the golden one.** The happy path rarely
  regresses silently; the error and edge paths do.
- **Explain the why where it isn't obvious.** A one-line comment on *why a case
  matters* ("a sync mismatch must be a hard filter, never a soft penalty") makes
  the suite a spec future readers can trust. Don't narrate the obvious.

See `references/frameworks.md` for stack-specific mocking patterns and idioms.

## 4. Run and iterate — and respect failures

Always run the suite you wrote. Untested tests are as untrustworthy as untested
code, and tests that don't even execute (wrong import, bad mock) are worse than
none — they signal safety that isn't there.

When a test fails, diagnose honestly before touching anything:

- **The test is wrong** (bad assumption, wrong fixture, over-strict assertion) →
  fix the test.
- **The code is wrong** — the test just found a real bug. **Do not "fix" the test
  to make the bug pass.** That is the single worst thing this skill could do:
  it converts a caught bug into a permanent blind spot. Instead, keep the test
  expressing the *correct* expected behavior, and surface the bug clearly to the
  user. If they want, fix the code so the test passes; otherwise leave the test
  (skipped or marked, with a note) as a record of the defect.

Iterate until the suite is green *for the right reasons* — every passing test
passes because the behavior is correct, not because you sanded the assertion down
until it couldn't fail.

## 5. Report — coverage and residual risk

Close with a short, honest summary so the user knows where they stand:

- **What you covered** and why it mattered (tie back to the risk triage).
- **Any bugs the tests surfaced** — the highest-value output of the whole
  exercise. Be specific and lead with these.
- **What's still uncovered** and how risky that gap is. Don't imply the project is
  fully tested when you covered three modules out of thirty. Silent gaps read as
  "all clear" when they aren't.
- The command to run the suite, if you added or changed how tests run.

A good ending leaves the user knowing exactly what's now protected, what broke,
and what they might want to come back for.
