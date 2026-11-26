# Project Rules

Single source of truth: [guardrails/AGENTS.md](./guardrails/AGENTS.md).

This file records project-local decisions that take precedence where the
mirrored guardrails leave a choice.

## Active stack

- Bun workspaces with one app: `apps/web` (Next.js App Router, React 19).
- TypeScript strict mode; absolute alias `@/*` maps to `apps/web/src/*`.
- Biome handles lint, format, and import organization; Lefthook runs the
  pre-commit gates.
- shadcn is the UI library of record. No primitives are generated yet;
  generated files will live in `apps/web/src/shared/components/ui/` and are
  read-only.
- Zod validates env in `apps/web/src/features/shared/env/index.ts`.

## Deliberately out of scope

The site is a blank scaffold. There is no API, database, auth, admin UI,
TanStack Query server state, or nuqs URL state yet. When any of these is
introduced, follow the corresponding mirrored rule and example before writing
code.

## Verification

`bun format`, `bun lint`, `bun guardrails`, `bun typecheck`.
