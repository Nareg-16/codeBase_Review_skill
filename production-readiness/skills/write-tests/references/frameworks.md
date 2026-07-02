# Framework-specific patterns

Read the section for the stack you're working in. The goal is always the same —
match the repo's existing idiom first; these are the defaults when there's no
example to follow, or when setting a project up from scratch.

## Detecting the runner

Don't guess the command — find it.

- **Node/TS**: check `package.json` `scripts` (`test`, `test:unit`) and
  devDependencies (`vitest`, `jest`, `@playwright/test`, `mocha`). Run via the
  declared script (`npm test`) or directly (`npx vitest run`, `npx jest`).
- **Python**: `pytest` if `pytest` is a dep or there are `test_*.py` files;
  otherwise `unittest`. Run `pytest -q` or `python -m pytest`.
- **Go**: `go test ./...`. Tests live in `_test.go` files beside the code.
- **Rust**: `cargo test`. Unit tests in a `#[cfg(test)] mod tests` block;
  integration tests in `tests/`.
- **Other**: look for a CI config (`.github/workflows/`, `.gitlab-ci.yml`) — it
  names the real test command the project trusts.

## Vitest (and Jest — nearly identical API)

```ts
import { describe, it, expect, vi, beforeEach } from "vitest"; // or "@jest/globals"
```

- Co-locate as `name.test.ts` next to the source unless the repo uses a `tests/`
  tree. Mirror the existing `include` glob in the vitest/jest config.
- **Mock module seams** with `vi.mock("<specifier>", () => ({ ... }))`. When a
  mock's return value must vary per test, hoist shared mutable state with
  `vi.hoisted(() => ({ ... }))` and flip its fields in `beforeEach` — `vi.mock`
  is hoisted above imports, so it can't close over ordinary top-level variables.
- **The mock specifier must match how the file under test imports the dependency,
  character for character — not how some *other* file imports it.** This is the
  most common reason a freshly written mock silently fails to intercept (the real
  module loads, hits real env/network, and a pile of tests fail at once). If
  `foo.ts` does `import { x } from "./bar"`, mock `vi.mock("./bar")` — even if a
  neighbouring test you copied from mocks the same module as `vi.mock("@/lib/bar")`
  via a path alias. An aliased path and a relative path resolve to *different
  module identities* as far as `vi.mock` matching is concerned, so the alias form
  won't catch a relative import. When you imitate an existing test, copy its
  *technique*, but rewrite the specifier to match your target's actual import line.
- **If the module reads `process.env` or other config at load time** (top-level
  `const url = process.env.X`), setting env after `import` has no effect — the
  value was already captured. Set the env first, then load the module fresh with
  `vi.resetModules()` + `await import("./mod")` inside each test (or `beforeEach`).
  This is the only reliable way to exercise its different-config branches.
- For a getter-style export (`get llmConfigured()`), mock it as a getter so the
  per-test value is read live.
- Build the smallest stand-in that satisfies what the code under test actually
  uses (e.g. a fake request that only implements `headers.get` + `json()`), not a
  full framework object.
- `beforeEach` resets all shared state and `mockReset()`s spies, so cases stay
  independent.
- React components: `@testing-library/react` (`render`, `screen`,
  `fireEvent`/`userEvent`) with the `jsdom`/`happy-dom` environment. Assert on
  visible text and roles, not internal state.
- **Testing DOM code under a `node` environment** (no jsdom, and you can't add
  it): stub the globals you need, but note that in modern Node several — most
  notably `navigator` — are defined as **getter-only** properties, so a plain
  `globalThis.navigator = {...}` throws `Cannot set property … which has only a
  getter`. Use `Object.defineProperty(globalThis, "navigator", { value, configurable: true, writable: true })`,
  and restore the original descriptor in `afterEach` so the stub doesn't leak
  into other test files. (Alternatively, opt a single file into a DOM env with a
  top-of-file `// @vitest-environment jsdom` comment — but only if jsdom is
  already installed; don't add a dependency to dodge a stub.)

## pytest

- Files `test_*.py`; functions `test_*`; classes `Test*` (no `__init__`).
- Use plain `assert` — pytest rewrites it for rich failure output.
- `@pytest.fixture` for setup; `@pytest.mark.parametrize` to drive one test over
  many input/expected pairs instead of copy-pasting cases.
- Mock with `unittest.mock` / `monkeypatch` (or `pytest-mock`'s `mocker`). Patch
  where the name is *used*, not where it's defined.
- `pytest.raises(ValueError)` for error paths; `tmp_path` for filesystem work.

## Go

- `func TestXxx(t *testing.T)` in `xxx_test.go`. Table-driven tests are the
  idiom: a slice of `struct{ name string; in ...; want ... }`, looped with
  `t.Run(tc.name, func(t *testing.T){ ... })`.
- `t.Fatalf` to stop a case, `t.Errorf` to continue. Define small interfaces so
  dependencies can be swapped for fakes in tests.

## General mocking guidance (any stack)

The dependencies most worth mocking — and most often left untested because
they're awkward — are the nondeterministic seams: **network, database,
filesystem, clock, randomness, and model/LLM calls**. Mock them so a test is fast
and deterministic, then assert the *contract* across both the success and the
failure of that dependency (e.g. "DB down → 503 and a friendly message, never an
unhandled 500"). The failure branch is usually where the real bug is.
