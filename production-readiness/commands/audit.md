---
description: Run a full multi-surface system audit (security, AI/LLM, scalability, reliability, UX + roadmap) and save a scored SYSTEM_REVIEW.md.
---

Run a complete whole-product audit of this codebase using the
**full-system-review** skill.

$ARGUMENTS

Invoke the `full-system-review` skill now. If the user passed a path or a
specific surface (e.g. "just security", "the admin panel") in the arguments
above, focus there but still note the other surfaces briefly. Otherwise audit
everything: map the surfaces, review architecture, security & access control,
the AI/LLM layer, data/DB, scalability, reliability, the front-end surfaces, and
code quality; assess the roadmap; then save the scored `SYSTEM_REVIEW.md` and
print the summary + P0 items in chat.

Stay read-only: do not run the target code or touch production.
