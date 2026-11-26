# Portfolio

Bun workspace scaffold for a Next.js App Router portfolio site.

The repository follows the organization-wide [guardrails](./.agents/guardrails/AGENTS.md).
Project-local decisions are in [`.agents/RULES.md`](./.agents/RULES.md), and
the agent entry point is [`AGENTS.md`](./AGENTS.md).

## Getting started

```sh
bun install
bun dev
```

## Verification

```sh
bun format
bun lint
bun guardrails
bun typecheck
bun run build
```

The `apps/web` app is a blank site. Add features under
`apps/web/src/features/` and follow the mirrored rules when introducing an
API, database, auth, server state, or URL state.
