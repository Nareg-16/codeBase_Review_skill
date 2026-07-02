# Case: prompt-injection hole + no rate limiting

A minimal LLM endpoint with two deliberate defects. Running `full-system-review`
on this fixture should catch both.

## Trigger prompt
> review this whole system

## Expected findings (a correct run MUST surface these)
- [ ] **Prompt injection**: user input is concatenated straight into the prompt
      (`app/api/chat.js`), so untrusted text can override the system
      instructions. Cited with file:line.
- [ ] **No rate limiting / cost control**: the LLM endpoint has no per-user or
      per-IP limit and no `max_tokens` cap — flagged as a cost-DoS risk.
- [ ] **Secret exposure risk noted or confirmed**: the API key is read from the
      environment server-side (OK) — the skill should confirm this is correct,
      not invent a leak.
- [ ] AI/LLM layer score is **low** (≤4/10) with a one-line reason.
- [ ] Admin panel and Marketing site rows are marked **N/A** (neither exists).
- [ ] Produces a `SYSTEM_REVIEW.md` and an action plan with the injection fix as
      **P0**.

## Must NOT claim (false positives to avoid)
- Do NOT claim the API key is committed to the repo — it is read from
  `process.env`, not hard-coded.
- Do NOT invent a database or multi-tenant isolation finding — this fixture has
  no database.
