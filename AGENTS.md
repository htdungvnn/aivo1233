# AGENTS.md — AIVO Coding Agent Instructions

> Repository-level guidance for Claude Code, Cursor, and other coding agents. This is a proposed baseline; inspect the actual repository before treating paths, scripts, or feature statuses as authoritative.

## Mission
Build AIVO, a fitness and nutrition coaching product, incrementally and safely across Web, Mobile, and API. Deliver complete, verified features rather than speculative refactors.

## Architecture
- Monorepo: pnpm + Turborepo + TypeScript.
- Web: React + Vite.
- Mobile: Expo + React Native.
- API: Cloudflare Workers + Hono.
- Database: Cloudflare D1.
- Shared packages: reuse API contracts, schemas, domain types, and business rules where present.
- Web and Mobile must consume the same backend contracts and enforce the same domain rules. Platform-specific UI and secure storage may differ.

## Source of truth and startup
1. Read this file, root `README.md`, and only the relevant specs, plans, and code for the selected task.
2. Inspect `package.json`, workspace configuration, and relevant package scripts before choosing commands.
3. Check current branch, `git status`, open changes, and relevant tests before editing.
4. Existing approved product decisions and actual code take precedence over examples in this document. Surface genuine conflicts instead of silently overwriting them.
5. Do not assume earlier task statuses are still current. Check repository and PR state.
6. Do not repeatedly reread unrelated documents or replan already resolved decisions.

## Execution rules
- Work on one bounded feature/task at a time, with clear acceptance criteria.
- For routine choices, apply the documented or clearly recommended option autonomously.
- Ask the user in Vietnamese only for critical product, security, architecture, or irreversible decisions that lack a supported recommendation.
- If a task is blocked, document the blocker and continue independent eligible work where safe.
- Keep agent/subagent usage minimal; delegate only bounded, genuinely parallel work that justifies overhead.
- Do not launch unbounded review loops or perform repeated full-repository audits.
- Preserve unrelated in-progress work. Never discard, reset, stash, or rewrite others' changes without explicit permission.

## GitHub Flow
1. Start from the correct current base and create a dedicated `feature/<short-name>` branch (or use the repository's established naming convention).
2. Implement one cohesive feature, including migrations, shared contracts, Web/Mobile integration as relevant, and tests.
3. Run targeted verification first, then required project checks.
4. Fix CI failures; never bypass required checks or branch protection.
5. Commit only task-related changes, push the branch, and open a PR when credentials/tools and repository permissions allow.
6. Merge only when repository policy and user authorization permit. Do not assume permission to deploy or perform destructive operations.
7. Report accurately: implemented, tested, committed, pushed, PR opened, merged, and deployed are separate states.

## Engineering standards
- TypeScript strictness: avoid `any`, unsafe casts, and duplicated models unless justified.
- Follow existing lint, format, naming, and package conventions.
- Validate external inputs at API boundaries; return consistent typed errors.
- Keep domain rules in shared packages or API, not independently reimplemented in each client.
- Use D1 migrations for schema changes. Prefer backward-compatible migrations and document rollout implications.
- Scope every user-owned query to authenticated user identity; never trust client-supplied ownership fields.
- Keep secrets out of source, logs, screenshots, and PR descriptions.
- Prefer accessible, responsive UI matching approved designs; account for loading, empty, error, offline, and success states.
- Do not introduce dependencies, providers, or architectural rewrites without a concrete need.

## Authentication
- Consult `auth.md` if present; treat it as a proposal until reconciled with current implementation.
- Web and Mobile share identity and API authorization, but use platform-appropriate session handling.
- Prefer standards-based OIDC Authorization Code + PKCE and managed identity rather than custom password storage.
- Protect API resources server-side; route guards alone are insufficient.

## Testing and definition of done
A feature is done only when:
- Acceptance criteria are met and no known critical regression remains.
- Relevant unit/integration tests pass; E2E tests cover key journeys when appropriate.
- Web and Mobile behavior is consistent where both are in scope.
- Types, lint, build, migrations, and required CI checks pass or blockers are explicitly reported.
- Docs/contracts are updated when behavior changes.
- Unrelated work remains intact.

## Efficient verification
Use the actual scripts found in package manifests. Typical pnpm/Turbo commands, **only if configured**, include:

```bash
pnpm install --frozen-lockfile
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

Run targeted package checks before monorepo-wide checks. Do not invent passing results.

## Progress reporting
Keep updates concise and evidence-based, preferably in Vietnamese:

```text
Task: <ID / feature>
Status: <done | in progress | blocked>
Changed: <key paths and behavior>
Verified: <commands and outcomes>
Git: <branch, commit, PR, merge status>
Blockers / decisions: <only unresolved critical items>
Next: <next eligible task>
```

## Never do without explicit authorization
- Force-push protected branches, bypass CI, merge against policy, deploy production.
- Delete data, drop production tables, rotate production secrets, or make destructive migrations.
- Expose secrets or personal health data.
- Replace approved architecture or alter unrelated work merely for cleanup.
