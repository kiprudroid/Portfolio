# AGENTS.md

Project entry point for agents. The canonical coding standards live in
[`.agents/guardrails/AGENTS.md`](./.agents/guardrails/AGENTS.md); project-local
constraints live in [`.agents/RULES.md`](./.agents/RULES.md).

## Load order

1. Read this file and `.agents/RULES.md`.
2. Read the mirrored guardrails entry point and its `rules/AGENT-USAGE.MD`.
3. Read the always-on rules: `GENERAL`, `NAMING`, `FEATURE-FOLDER`,
   `FALLBACKS`, `TOOLING`, `ENV-VARS`.
4. Read stack rules that apply: `NEXTJS`, `REACT`, `VALIDATION`, `SEO`,
   `STYLING` and `SHADCN`.
5. Read task-dependent rules and matching `examples/*.MD` before introducing
   new architecture.

## Hard rules

- No source file exceeds ~150 lines.
- Use absolute aliases (`@/*`) for imports; no relative imports.
- Components and functions are arrow functions with named exports; only
  framework route/config files use default exports.
- Organize code feature-first; `apps/web/src/features/` mirrors future API
  features by domain name.
- Let the UI library own styling. Check variants/props first; no one-off
  `className`/`style` overrides.
- `process.env` is allowed only in `apps/web/src/features/shared/env/index.ts`.
- Server state must go through TanStack Query and a typed API client when an
  API is introduced.
- URL filter/sort/page state must use nuqs when introduced.
- Do not edit files under `node_modules` or generated UI primitives.

## Layout

```
.
├── apps/web/                     # Next.js App Router site (@/* -> src/*)
│   └── src/
│       ├── app/                  # route files
│       └── features/shared/      # env, SEO, shared primitives
├── packages/                     # reserved for shared packages
├── scripts/guardrails.ts         # automated rule checks
├── .agents/guardrails/           # mirrored single source of truth
├── .agents/RULES.md              # project-local constraints
├── biome.json                    # root lint/format config
└── lefthook.yml                  # pre-commit gates
```

## Stack

- Bun workspaces, TypeScript strict mode, Biome, Lefthook.
- Next.js App Router with React 19. Blank site: no API, DB, auth, server
  state, or URL state has been introduced yet.
- shadcn is the UI library of record; no primitives have been generated.
  Generated primitives belong in `apps/web/src/shared/components/ui/` and
  are read-only.
- Zod validates client env once in `apps/web/src/features/shared/env`.

## Verification

Run before every commit:

```sh
bun format
bun lint
bun guardrails
bun typecheck
```

If a rule cannot be followed, state the reason explicitly instead of silently
deviating.
