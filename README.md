# AIVO

**AIVO** is a fitness and nutrition coaching product with a shared backend serving Web and Mobile clients.

> This README is a proposed repository baseline based on the agreed stack. Verify actual package names, commands, routes, and implemented feature statuses against the repository before publishing.

## Product scope
AIVO aims to support health-profile onboarding, manual health/activity tracking, nutrition tracking, and workout planning. Features should be delivered incrementally with shared contracts and consistent rules across platforms. Do not interpret this list as proof that every feature is complete.

## Tech stack

| Layer | Technology |
|---|---|
| Monorepo | pnpm workspaces, Turborepo, TypeScript |
| Web | React, Vite |
| Mobile | Expo, React Native |
| API | Cloudflare Workers, Hono |
| Database | Cloudflare D1 |
| Contracts | Shared TypeScript types / validation schemas |
| Workflow | GitHub Flow, feature branches, PRs, CI |

## Architecture

```text
             Web (React/Vite)
                    |
                    | shared API contracts
                    v
            Cloudflare Workers
               Hono API
                    ^
                    | shared API contracts
                    |
          Mobile (Expo/React Native)
                    |
                    v
              Cloudflare D1
```

Both clients call the same API. The API owns authorization, persistence, and authoritative business rules. Platform-specific navigation, layout, and local storage remain in the clients.

## Repository structure

Actual directory names may differ. Confirm against the current workspace configuration.

```text
AIVO/
├── apps/
│   ├── web/          # React + Vite
│   ├── mobile/       # Expo + React Native
│   └── api/          # Cloudflare Workers + Hono
├── packages/         # Shared contracts, schemas, utilities (as present)
├── docs/             # Specs, plans, implementation decisions
├── AGENTS.md         # Agent working rules
├── auth.md           # Proposed Web/Mobile authentication design
├── package.json
├── pnpm-workspace.yaml
└── turbo.json
```

## Prerequisites
- Node.js version required by the repository (`.node-version`, `.nvmrc`, or `package.json` engines).
- pnpm version specified by `packageManager` in root `package.json`.
- Cloudflare account and Wrangler for API/D1 work.
- Xcode/iOS Simulator for iOS development, or Android Studio/Android Emulator for Android development.

Using `fnm` to manage Node versions is optional; do not replace an existing working setup without need.

## Local development

Inspect the repository's scripts first. Common commands are:

```bash
corepack enable
pnpm install
pnpm dev
```

If `pnpm dev` is not defined, use the actual workspace scripts from `package.json`, such as filtered app commands. Do not assume ports, environment variable names, or emulator targets.

### Environment configuration
- Copy provided `.env.example` templates into local untracked env files, if available.
- Configure API origin, identity provider settings, and Cloudflare bindings according to the repository's environment documentation.
- Use Wrangler secrets or the project's approved secret manager for deployed credentials.
- Never commit tokens, passwords, `.dev.vars`, or private health data.

### Cloudflare D1
Use migrations and commands defined in the API package. Check the configured database binding and environment before applying migrations. Local and production migration commands must remain distinct; never run production migrations implicitly.

## Core feature areas

| Area | Expected responsibility |
|---|---|
| Authentication | Shared identity, sessions, protected API access; see `auth.md` |
| Onboarding | Health profile collection and completion status |
| Manual tracking | User-entered health/activity metrics |
| Nutrition | Manual food/nutrition logging and related calculations |
| Workout | Manual workout planning and tracking |
| Shared contracts | Typed requests/responses, validation, consistent errors |

Current completion and PR status must be checked in the repository or project tracker.

## Quality checks

Use scripts that actually exist in the workspace:

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

Before a PR, run the required checks and test impacted Web, Mobile, and API flows. Fix failing CI rather than bypassing protections.

## Development workflow
1. Select a task from the approved specs/plan.
2. Read only relevant documentation and code.
3. Create a feature branch.
4. Implement the smallest complete vertical slice.
5. Validate contracts, database ownership, UI states, and tests.
6. Open a PR and follow repository review/CI rules.
7. Merge/deploy only when authorized and allowed by protections.

Coding agents must also follow [AGENTS.md](./AGENTS.md).

## Documentation
- [AGENTS.md](./AGENTS.md): agent operating rules and definition of done.
- [auth.md](./auth.md): proposed authentication logic for Web/Mobile, pending reconciliation with implementation.
- `docs/`: approved product specifications, plans, and architecture decisions, where present.

## Security and privacy
AIVO may process sensitive health-related information. Enforce per-user authorization on the API, minimize collected data, avoid sensitive logging, secure credentials, and review retention/deletion requirements before production launch.

## Project status
This README does not assert that features are merged or deployed. Refer to the repository, CI, and PR history for the current status.
