# production-readiness — Claude Code plugin marketplace

This repository is a **Claude Code plugin marketplace** hosting one plugin,
[`production-readiness`](production-readiness/README.md): a read-only
whole-system audit plus a test-writing skill to harden what the audit flags.

## Install (for you or a teammate)

In any Claude Code session:

```
/plugin marketplace add <your-git-host>/production-readiness
/plugin install production-readiness@production-readiness-marketplace
```

The first line registers this repo as a marketplace; the second installs the
plugin from it. After install, restart Claude Code (or start a new session) and
the skills, commands, and agent are available in every project.

> Prefer not to use git? A teammate can instead clone this repo and point their
> Claude Code plugins directory at it, or copy the `production-readiness/`
> folder into their local plugins path. The marketplace route is recommended
> because it makes updates a one-command `/plugin update`.

## What it gives you

- **`/audit`** — full multi-surface review → scored `SYSTEM_REVIEW.md` + action
  plan + roadmap verdict.
- **`/harden`** — write the risk-prioritized tests the audit called for.
- **`auditor`** agent — read-only reviewer for large monorepos.

See [production-readiness/README.md](production-readiness/README.md) for details.

## Repository layout

```
production-readiness/                 (marketplace repo root)
  .claude-plugin/
    marketplace.json                  lists the plugin
  production-readiness/               the plugin itself
    .claude-plugin/plugin.json        plugin manifest
    skills/full-system-review/        the audit skill
    skills/write-tests/               the test-writing skill
    commands/audit.md, harden.md      slash commands
    agents/auditor.md                 read-only auditor sub-agent
    tests/                            evals for the skills
    README.md
```

## Versioning
Bump `version` in both `.claude-plugin/marketplace.json` and
`production-readiness/.claude-plugin/plugin.json` when you ship changes, so
`/plugin update` picks them up.
